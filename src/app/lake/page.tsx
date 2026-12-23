import type { Metadata } from 'next';
import { Lake } from '@/worlds/Lake';
import './lake.css';

export const metadata: Metadata = { title: 'The Lake', description: 'Lokesh Babu, AI engineer: one day at a mountain lake.' };

export default function Page() { return <Lake />; }
