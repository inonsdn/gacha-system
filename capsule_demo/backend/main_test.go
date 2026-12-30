package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
)

func newTestStore(t *testing.T) *Store {
	t.Helper()
	s, err := NewStore()
	if err != nil {
		t.Fatal(err)
	}
	return s
}

// Many people pulling at once must empty the machine exactly: every capsule
// goes to one person, and everyone else is told it is sold out.
func TestConcurrentDrawsEmptyMachineExactly(t *testing.T) {
	s := newTestStore(t)
	before, _ := s.Get("bread-cats")
	var mu sync.Mutex
	got, soldOut := map[string]int{}, 0
	var wg sync.WaitGroup
	const people = 200
	for i := range people {
		wg.Add(1)
		go func() {
			defer wg.Done()
			d, err := s.Draw("bread-cats", fmt.Sprint(i))
			mu.Lock()
			defer mu.Unlock()
			if errors.Is(err, ErrSoldOut) {
				soldOut++
			} else if err != nil {
				t.Error(err)
			} else {
				got[d.ItemID]++
			}
		}()
	}
	wg.Wait()
	for _, it := range before.Items {
		if got[it.ID] != it.Remaining {
			t.Errorf("%s: gave out %d, stock was %d", it.ID, got[it.ID], it.Remaining)
		}
	}
	if soldOut != people-before.Remaining {
		t.Errorf("sold out %d times, want %d", soldOut, people-before.Remaining)
	}
}

func TestRetryReturnsSameCapsule(t *testing.T) {
	s := newTestStore(t)
	a, err := s.Draw("bread-cats", "r1")
	if err != nil {
		t.Fatal(err)
	}
	b, err := s.Draw("bread-cats", "r1")
	if err != nil || a.ItemID != b.ItemID || a.Machine.Remaining != b.Machine.Remaining {
		t.Fatalf("retry gave %+v, %v; want %+v", b, err, a)
	}
	if m, _ := s.Get("bread-cats"); m.Remaining != a.Machine.Remaining {
		t.Errorf("retry took another capsule: %d left, want %d", m.Remaining, a.Machine.Remaining)
	}
	if _, err := s.Draw("pocket-sea", "r1"); !errors.Is(err, ErrReused) {
		t.Errorf("other machine, same id: %v, want ErrReused", err)
	}
}

// Every remaining capsule should be equally likely.
func TestOddsFollowStock(t *testing.T) {
	s := newTestStore(t)
	m, _ := s.Get("bread-cats")
	const n = 20_000
	got := map[string]int{}
	for i := range n {
		if err := s.Reset(); err != nil {
			t.Fatal(err)
		}
		d, err := s.Draw("bread-cats", fmt.Sprint(i))
		if err != nil {
			t.Fatal(err)
		}
		got[d.ItemID]++
	}
	for _, it := range m.Items {
		want := float64(it.Remaining) / float64(m.Remaining)
		if have := float64(got[it.ID]) / n; have < want-0.02 || have > want+0.02 {
			t.Errorf("%s: drawn %.3f of the time, want about %.3f", it.ID, have, want)
		}
	}
}

func TestAPI(t *testing.T) {
	h := newHandler(newTestStore(t), "")
	call := func(method, path, body string) *httptest.ResponseRecorder {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest(method, path, strings.NewReader(body)))
		return w
	}
	for _, c := range []struct {
		method, path, body string
		status             int
	}{
		{"GET", "/api/machines", "", http.StatusOK},
		{"GET", "/api/machines/nope", "", http.StatusNotFound},
		{"POST", "/api/machines/nope/draw", `{"requestId":"a"}`, http.StatusNotFound},
		{"POST", "/api/machines/pocket-sea/draw", `{}`, http.StatusBadRequest},
		{"POST", "/api/machines/pocket-sea/draw", `nonsense`, http.StatusBadRequest},
	} {
		if w := call(c.method, c.path, c.body); w.Code != c.status {
			t.Errorf("%s %s: %d, want %d", c.method, c.path, w.Code, c.status)
		}
	}
	for left := 3; left >= 0; left-- {
		w := call("POST", "/api/machines/pocket-sea/draw", fmt.Sprintf(`{"requestId":"p%d"}`, left))
		var d Draw
		if err := json.Unmarshal(w.Body.Bytes(), &d); err != nil || d.Machine.Remaining != left {
			t.Fatalf("draw left %d, want %d (%v)", d.Machine.Remaining, left, err)
		}
	}
	if w := call("POST", "/api/machines/pocket-sea/draw", `{"requestId":"last"}`); w.Code != http.StatusConflict {
		t.Errorf("empty machine: %d, want 409", w.Code)
	}
	if w := call("POST", "/api/reset", ""); w.Code != http.StatusOK {
		t.Errorf("reset: %d", w.Code)
	}
}
