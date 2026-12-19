import type { Metadata } from "next";
import { Geist, Geist_Mono , Rubik } from "next/font/google";
import "./globals.css";
import { Providers , AuthBootstrapc}from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Configure the font object
const rubik = Rubik({
  subsets: ['latin'],
  variable: "--font-rubik",
  display: 'swap', // Prevents layout shift
});


const baseUrl = process.env.APP_URL || 'https://vibe-code-live.vercel.in';

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),

  title: {
    default: 'Vibe Code Live',
    template: '%s | Vibe Code Live',
  },

  description:
    'our website is collebrative coding platform for students and teachers to learn and teach programming in real-time. It help teacher to manage lab or workshops by sharing each students status snapshot at real time and also helps students to directly interact with teacher and ask question.',

  keywords: [
    'Coding Platform',
    'Real-Time Collaboration',
    'Educational Technology',
    'Programming Education',
    'Meeting',
    'Live Code share',
    'Lab and workshop Managment'
  ],

  authors: [{ name: 'Aman Nagar' }],

  openGraph: {
    title: 'Vibe-code-live',
    description: 'collebrative coding platform for students and teachers',
    url: baseUrl,
    siteName: 'vibe-code-live',
    // images: [
    //   {
    //     url: '/og-image.png',
    //     width: 1200,
    //     height: 630,
    //     alt: 'Your Website',
    //   },
    // ],
    locale: 'en_US',
    type: 'website',
  },

  // twitter: {
  //   card: 'summary_large_image',
  //   title: 'vibe code live',
  //   description: 'collebrative coding platform for students and teachers',
  //   images: ['/og-image.png'],
  // },

  robots: {
    index: true,
    follow: true,
  },
    verification: {
    google: "36c2_gS965wsrumHSor0n2bjd7AAsVCpDmo-Y2ezwNI",
  },
}


// export const metadata: Metadata = {
//   title: "TeachView Live | Real-Time Collaborative Coding & Classroom Telemetry",
//   description:
//     "Interactive Monaco code editor classrooms with live student telemetry, multi-language execution via Judge0, and AI-assisted struggle detection.",
//   verification: {
//     google: "36c2_gS965wsrumHSor0n2bjd7AAsVCpDmo-Y2ezwNI",
//   },
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${rubik.variable} ${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <AuthBootstrapc>{children}</AuthBootstrapc>
        </Providers>
      </body>
    </html>
  );
}
