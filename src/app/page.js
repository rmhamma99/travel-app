"use client";
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { ref, onValue, push, set } from 'firebase/database';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';

export default function Home() {
  const { user, role, loading } = useAuth();
  const router = useRouter();
  
  const [voyages, setVoyages] = useState({});
  const [hotels, setHotels] = useState({});
  const [bookingLoading, setBookingLoading] = useState(null);

  useEffect(() => {
    const voyagesRef = ref(db, 'offresVoyage');
    const unsubV = onValue(voyagesRef, snapshot => setVoyages(snapshot.val() || {}));
    
    const hotelsRef = ref(db, 'offresHotel');
    const unsubH = onValue(hotelsRef, snapshot => setHotels(snapshot.val() || {}));
    
    return () => { unsubV(); unsubH(); };
  }, []);

  const handleSignOut = () => {
    signOut(auth);
  };

  const handleBook = async (offerId, type) => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (role !== 'CLIENT') {
      alert('Only clients can make reservations.');
      return;
    }

    setBookingLoading(offerId);
    const collection = type === 'VOYAGE' ? 'reservationsVoyage' : 'reservationsHotel';
    const newResRef = push(ref(db, collection));
    
    await set(newResRef, {
      id_client: user.uid,
      [type === 'VOYAGE' ? 'id_voyage' : 'id_hotel']: offerId,
      etat: 'CONFIRMEE',
      createdAt: new Date().toISOString()
    });
    
    setBookingLoading(null);
    alert('Reservation Confirmed!');
  };

  return (
    <div className="layout-container">
      <nav className={styles.navbar}>
        <div className={styles.logo}>Voyage<span className="heading-gradient">Elite</span></div>
        <div className={styles.navLinks}>
          <a href="#offers">Offers</a>
          
          {!loading && user ? (
            <>
              {role === 'ADMIN' && <a href="/admin" style={{ color: 'var(--color-primary)' }}>Admin Dashboard</a>}
              {role === 'AGENCE' && <a href="/agency" style={{ color: 'var(--color-primary)' }}>Agency Dashboard</a>}
              {role === 'CLIENT' && <a href="/reservations" style={{ color: 'var(--color-primary)' }}>My Bookings</a>}
              <button className={styles.btnSecondary} onClick={handleSignOut}>Sign Out</button>
            </>
          ) : (
             <button className="btn-primary" onClick={() => router.push('/login')}>Sign In</button>
          )}
        </div>
      </nav>

      <main className={styles.hero}>
        <div className={styles.heroContent}>
          <h1>Discover Your Next <span className="heading-gradient">Adventure</span></h1>
          <p>Book premium hotels and curated travel experiences posted by top agencies.</p>
          <div className={styles.ctaGroup}>
            <a href="#offers"><button className="btn-primary">Explore Offers</button></a>
          </div>
        </div>
      </main>

      <section id="offers" style={{ padding: '4rem 0' }}>
        <h2 className="heading-gradient" style={{ textAlign: 'center', marginBottom: '3rem', fontSize: '2.5rem' }}>Top Offers</h2>
        
        <div style={{ display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          
          {/* VOYAGES */}
          {Object.keys(voyages).map(id => (
            <div key={id} className={`glass-panel ${styles.glassCard}`} style={{ animation: 'none' }}>
              <div className={styles.cardHeader}>
                <div className={styles.cardImagePlaceholder} style={{ background: 'linear-gradient(45deg, #6366f1, #3b82f6)' }}></div>
                <h3>{voyages[id].titre}</h3>
                <p>{voyages[id].destination} • {voyages[id].nombre_jour} days</p>
              </div>
              <div className={styles.cardFooter}>
                <span>${voyages[id].prix}</span>
                <button 
                  className="btn-primary" 
                  onClick={() => handleBook(id, 'VOYAGE')}
                  disabled={bookingLoading === id}
                >
                  {bookingLoading === id ? 'Booking...' : 'Book Trip'}
                </button>
              </div>
            </div>
          ))}

          {/* HOTELS */}
          {Object.keys(hotels).map(id => (
            <div key={id} className={`glass-panel ${styles.glassCard}`} style={{ animation: 'none' }}>
              <div className={styles.cardHeader}>
                <div className={styles.cardImagePlaceholder} style={{ background: 'linear-gradient(45deg, #ec4899, #f43f5e)' }}></div>
                <h3>{hotels[id].titre}</h3>
                <p>{hotels[id].destination || hotels[id].adresse} • {hotels[id].nombre_jour} days</p>
              </div>
              <div className={styles.cardFooter}>
                <span>${hotels[id].prix}</span>
                <button 
                  className="btn-primary" 
                  onClick={() => handleBook(id, 'HOTEL')}
                  disabled={bookingLoading === id}
                >
                  {bookingLoading === id ? 'Booking...' : 'Book Hotel'}
                </button>
              </div>
            </div>
          ))}
          
          {Object.keys(voyages).length === 0 && Object.keys(hotels).length === 0 && (
            <p style={{ textAlign: 'center', gridColumn: '1 / -1', color: 'var(--color-text-muted)' }}>No offers available at the moment.</p>
          )}

        </div>
      </section>
    </div>
  );
}
