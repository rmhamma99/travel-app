"use client";
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { ref, onValue, push, set, remove } from 'firebase/database';
import { useRouter } from 'next/navigation';

export default function AgencyDashboard() {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  
  const [voyages, setVoyages] = useState({});
  const [hotels, setHotels] = useState({});
  const [isAdding, setIsAdding] = useState(false);
  const [offerType, setOfferType] = useState('VOYAGE'); // VOYAGE or HOTEL
  const [formData, setFormData] = useState({
    titre: '', description: '', prix: '', destination: '', date_depart: '', nombre_jour: ''
  });

  useEffect(() => {
    if (!loading) {
      if (!user || role !== 'AGENCE') {
        router.push('/');
        return;
      }

      const voyagesRef = ref(db, 'offresVoyage');
      const unsubV = onValue(voyagesRef, (snapshot) => {
        if (snapshot.exists()) {
          const allVoyages = snapshot.val();
          const myVoyages = Object.keys(allVoyages).reduce((acc, key) => {
            if (allVoyages[key].id_Agence === user.uid) acc[key] = allVoyages[key];
            return acc;
          }, {});
          setVoyages(myVoyages);
        } else {
          setVoyages({});
        }
      });

      const hotelsRef = ref(db, 'offresHotel');
      const unsubH = onValue(hotelsRef, (snapshot) => {
        if (snapshot.exists()) {
          const allHotels = snapshot.val();
          const myHotels = Object.keys(allHotels).reduce((acc, key) => {
            if (allHotels[key].id_Agence === user.uid) acc[key] = allHotels[key];
            return acc;
          }, {});
          setHotels(myHotels);
        } else {
          setHotels({});
        }
      });

      return () => { unsubV(); unsubH(); };
    }
  }, [user, role, loading, router]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    const collection = offerType === 'VOYAGE' ? 'offresVoyage' : 'offresHotel';
    const newOfferRef = push(ref(db, collection));
    
    await set(newOfferRef, {
      ...formData,
      id_Agence: user.uid,
      prix: parseFloat(formData.prix),
      nombre_jour: parseInt(formData.nombre_jour),
      etat: 'DISPONIBLE'
    });
    
    setIsAdding(false);
    setFormData({ titre: '', description: '', prix: '', destination: '', date_depart: '', nombre_jour: '' });
  };

  const handleDelete = async (type, id) => {
    await remove(ref(db, `${type}/${id}`));
  };

  if (loading || role !== 'AGENCE') return <p style={{ padding: '2rem' }}>Loading Agency Dashboard...</p>;

  return (
    <div className="layout-container" style={{ paddingTop: '3rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="heading-gradient">Agency Dashboard</h1>
        <button className="btn-primary" onClick={() => setIsAdding(!isAdding)}>
          {isAdding ? 'Cancel' : 'Add New Offer'}
        </button>
      </div>

      {isAdding && (
        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>Add New {offerType === 'VOYAGE' ? 'Trip' : 'Hotel'} Offer</h2>
          <select 
            value={offerType} 
            onChange={(e) => setOfferType(e.target.value)}
            style={{ marginBottom: '1rem', width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'white' }}
          >
            <option value="VOYAGE">Trip (Voyage)</option>
            <option value="HOTEL">Hotel</option>
          </select>

          <form onSubmit={handleAddSubmit} style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}>
            <input required placeholder="Title" value={formData.titre} onChange={e => setFormData({...formData, titre: e.target.value})} style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'transparent', color: 'white' }} />
            <input required placeholder="Price" type="number" value={formData.prix} onChange={e => setFormData({...formData, prix: e.target.value})} style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'transparent', color: 'white' }} />
            <input required placeholder={offerType === 'VOYAGE' ? 'Destination' : 'Location (Adresse)'} value={formData.destination} onChange={e => setFormData({...formData, destination: e.target.value})} style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'transparent', color: 'white' }} />
            <input required placeholder="Number of Days" type="number" value={formData.nombre_jour} onChange={e => setFormData({...formData, nombre_jour: e.target.value})} style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'transparent', color: 'white' }} />
            <textarea required placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} style={{ gridColumn: 'span 2', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'transparent', color: 'white', minHeight: '100px' }} />
            <button type="submit" className="btn-primary" style={{ gridColumn: 'span 2' }}>Save Offer</button>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        <div>
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--color-primary)' }}>My Trips (Voyages)</h2>
          {Object.keys(voyages).length === 0 ? <p>No trips posted yet.</p> : null}
          {Object.keys(voyages).map(id => (
            <div key={id} className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
              <h3>{voyages[id].titre}</h3>
              <p style={{ color: 'var(--color-text-muted)' }}>{voyages[id].destination} • {voyages[id].nombre_jour} days</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                <span style={{ fontWeight: 'bold' }}>${voyages[id].prix}</span>
                <button onClick={() => handleDelete('offresVoyage', id)} style={{ color: '#ec4899', background: 'transparent', border: 'none', cursor: 'pointer' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>

        <div>
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--color-accent)' }}>My Hotels</h2>
          {Object.keys(hotels).length === 0 ? <p>No hotels posted yet.</p> : null}
          {Object.keys(hotels).map(id => (
            <div key={id} className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
              <h3>{hotels[id].titre}</h3>
              <p style={{ color: 'var(--color-text-muted)' }}>{hotels[id].destination || hotels[id].adresse} • {hotels[id].nombre_jour} days</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                <span style={{ fontWeight: 'bold' }}>${hotels[id].prix}</span>
                <button onClick={() => handleDelete('offresHotel', id)} style={{ color: '#ec4899', background: 'transparent', border: 'none', cursor: 'pointer' }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
