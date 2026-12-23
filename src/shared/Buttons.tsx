'use client';

import type { ReactNode } from 'react';
import { openAsk, openProject } from './open';

export const ProjectButton = ({ slug, className, children }: { slug: string; className?: string; children: ReactNode }) => <button type="button" className={className} onClick={() => openProject(slug)}>{children}</button>;
export const AskButton = ({ q, className, children }: { q?: string; className?: string; children: ReactNode }) => <button type="button" className={className} onClick={() => openAsk(q)}>{children}</button>;
