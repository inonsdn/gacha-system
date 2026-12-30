package main

import (
	"crypto/rand"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"math/big"
	"sync"
)

//go:embed catalog.json
var catalogJSON []byte

var (
	ErrNotFound = errors.New("machine not found")
	ErrSoldOut  = errors.New("machine is sold out")
	ErrReused   = errors.New("requestId was already used on another machine")
)

// Item is one design in a machine. Remaining is the number of real capsules
// left, so the odds of a design are always Remaining / Machine.Remaining.
type Item struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Secret    bool   `json:"secret"`
	Count     int    `json:"count"`
	Remaining int    `json:"remaining"`
}

type Machine struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Shop      string `json:"shop"`
	Kind      string `json:"kind"`
	Price     int    `json:"price"`
	Color     string `json:"color"`
	Capsule   string `json:"capsule"`
	Total     int    `json:"total"`
	Remaining int    `json:"remaining"`
	Items     []Item `json:"items"`
}

type Draw struct {
	ItemID  string  `json:"itemId"`
	Machine Machine `json:"machine"`
}

// maxRemembered bounds how many past draws are kept for safe retries.
const maxRemembered = 10_000

// Store keeps every machine in memory. One mutex guards all of it, so two
// people can never be given the same capsule.
type Store struct {
	mu       sync.Mutex
	machines []Machine
	draws    map[string]Draw // by requestId
	order    []string        // requestIds, oldest first
}

func NewStore() (*Store, error) {
	s := &Store{}
	return s, s.Reset()
}

// Reset refills every machine to its starting stock.
func (s *Store) Reset() error {
	var raw []struct {
		Machine
		Items []struct {
			Item
			Start int `json:"start"`
		} `json:"items"`
	}
	if err := json.Unmarshal(catalogJSON, &raw); err != nil {
		return fmt.Errorf("catalog: %w", err)
	}
	machines := make([]Machine, 0, len(raw))
	for _, r := range raw {
		m := r.Machine
		for _, it := range r.Items {
			if it.Start < 0 || it.Start > it.Count {
				return fmt.Errorf("catalog: %s/%s: start %d is outside 0..%d", m.ID, it.ID, it.Start, it.Count)
			}
			it.Item.Remaining = it.Start
			m.Items = append(m.Items, it.Item)
			m.Total += it.Count
			m.Remaining += it.Start
		}
		machines = append(machines, m)
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	s.machines, s.draws, s.order = machines, map[string]Draw{}, nil
	return nil
}

func (m Machine) clone() Machine {
	m.Items = append([]Item(nil), m.Items...)
	return m
}

func (s *Store) List() []Machine {
	s.mu.Lock()
	defer s.mu.Unlock()
	out := make([]Machine, len(s.machines))
	for i, m := range s.machines {
		out[i] = m.clone()
	}
	return out
}

func (s *Store) find(id string) *Machine {
	for i := range s.machines {
		if s.machines[i].ID == id {
			return &s.machines[i]
		}
	}
	return nil
}

func (s *Store) Get(id string) (Machine, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if m := s.find(id); m != nil {
		return m.clone(), nil
	}
	return Machine{}, ErrNotFound
}

// Draw takes one capsule out, each remaining capsule being equally likely.
// Repeating a requestID returns the first result and takes nothing more, so a
// phone that loses signal mid-draw can safely ask again.
func (s *Store) Draw(machineID, requestID string) (Draw, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if d, ok := s.draws[requestID]; ok {
		if d.Machine.ID != machineID {
			return Draw{}, ErrReused
		}
		return d, nil
	}
	m := s.find(machineID)
	if m == nil {
		return Draw{}, ErrNotFound
	}
	if m.Remaining == 0 {
		return Draw{}, ErrSoldOut
	}
	n, err := rand.Int(rand.Reader, big.NewInt(int64(m.Remaining)))
	if err != nil {
		return Draw{}, err
	}
	pick := int(n.Int64())
	i := 0
	for pick >= m.Items[i].Remaining {
		pick -= m.Items[i].Remaining
		i++
	}
	m.Items[i].Remaining--
	m.Remaining--
	d := Draw{ItemID: m.Items[i].ID, Machine: m.clone()}
	s.draws[requestID] = d
	s.order = append(s.order, requestID)
	if len(s.order) > maxRemembered {
		delete(s.draws, s.order[0])
		s.order = s.order[1:]
	}
	return d, nil
}
