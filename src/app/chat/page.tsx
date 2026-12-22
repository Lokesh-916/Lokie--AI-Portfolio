import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Chat } from '@/components/Chat';

export const metadata: Metadata = { title: 'Chat', description: 'Ask about Lokesh Babu, his projects and his experience.' };

export default function ChatPage() {
  return <Suspense><Chat /></Suspense>;
}
