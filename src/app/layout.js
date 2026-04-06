import './globals.css';

export const metadata = {
  title: 'VoyageElite | Premium Travel & Hotels',
  description: 'Book your next luxury adventure with us. Best hotels and trips guaranteed.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
