import type { Metadata } from 'next';
import { Table } from '@/worlds/Table';
import './table.css';

export const metadata: Metadata = { title: 'The Table', description: 'Lokesh Babu, AI engineer: twenty-one things on a table.' };

export default function Page() { return <Table />; }
