import type { Metadata } from 'next';
import { Board } from '@/worlds/Board';
import './board.css';

export const metadata: Metadata = { title: 'The Board', description: 'Lokesh Babu, AI engineer: his projects on a circuit board.' };

export default function Page() { return <Board />; }
