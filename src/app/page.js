import React from 'react';
import styles from './page.module.css';

export default function Home() {
  return (
    <div className="layout-container">
      <nav className={styles.navbar}>
        <div className={styles.logo}>Voyage<span className="heading-gradient">Elite</span></div>
        <div className={styles.navLinks}>
          <a href="#">Destinations</a>
          <a href="#">Hotels</a>
          <button className="btn-primary">Sign In</button>
        </div>
      </nav>

      <main className={styles.hero}>
        <div className={styles.heroContent}>
          <h1>Discover Your Next <span className="heading-gradient">Adventure</span></h1>
          <p>Book premium hotels and curated travel experiences with just a few clicks. Your journey begins here.</p>
          <div className={styles.ctaGroup}>
            <button className="btn-primary">Explore Offers</button>
            <button className={styles.btnSecondary}>Partner with us</button>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <div className={`glass-panel ${styles.glassCard}`}>
            <div className={styles.cardHeader}>
              <div className={styles.cardImagePlaceholder}></div>
              <h3>Luxury Maldives Resort</h3>
              <p>5 Nights • All Inclusive</p>
            </div>
            <div className={styles.cardFooter}>
              <span>$2,499</span>
              <button className="btn-primary">Book Now</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
