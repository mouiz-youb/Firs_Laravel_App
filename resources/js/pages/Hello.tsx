import React from 'react';

// Define the type for the data coming from Laravel
interface HelloProps {
    message: string;
}

export default function Hello({ message }: HelloProps) {
    return (
        <div style={{ 
            display: 'flex', 
            flexDirection: 'column',
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '100vh', 
            fontFamily: 'sans-serif',
            backgroundColor: '#f3f4f6'
        }}>
            <h1 style={{ color: '#4f46e5', fontSize: '2.5rem' }}>
                Connected Successfully!
            </h1>
            {/* This displays the variable passed from your web.php file */}
            <p style={{ fontSize: '1.25rem', color: '#374151' }}>
                {message}
            </p>
        </div>
    );
}