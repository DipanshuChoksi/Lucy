import React from 'react';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata = {
  title: 'Lucy',
  description: 'A near-black product-focused workspace for technical knowledge triage.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-canvas text-ink antialiased selection:bg-primary/30 selection:text-ink">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#141516',
              color: '#f7f8f8',
              border: '1px solid #34343a',
              fontSize: '14px',
            },
          }}
        />
      </body>
    </html>
  );
}
