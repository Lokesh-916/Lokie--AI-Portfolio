import type { Metadata } from 'next';
import { Pass } from '@/worlds/Pass';
import './pass.css';

export const metadata: Metadata = { title: 'The Pass', description: 'Lokesh Babu, AI engineer: walk around a motorcycle at the top of a mountain road.' };

export default function Page() { return <Pass />; }
