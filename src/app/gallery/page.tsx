import type { Metadata } from 'next';
import { Gallery } from '@/worlds/Gallery';
import './gallery.css';

export const metadata: Metadata = { title: 'The Gallery', description: 'Lokesh Babu, AI engineer: a concrete museum of his projects.' };

export default function Page() { return <Gallery />; }
