// ========================================
// ARMAZENAMENTO LOCAL
// Salva e carrega projetos no navegador
// ========================================

import { ApostilaProject } from '@/types';

const STORAGE_KEY = 'apostila_ia_projects';

/** Salva um projeto no localStorage */
export function saveProject(project: ApostilaProject): void {
  try {
    const projects = loadAllProjects();
    const index = projects.findIndex(p => p.id === project.id);
    if (index >= 0) {
      projects[index] = { ...project, updatedAt: new Date().toISOString() };
    } else {
      projects.push(project);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch (err) {
    console.error('Erro ao salvar projeto:', err);
  }
}

/** Carrega todos os projetos salvos */
export function loadAllProjects(): ApostilaProject[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/** Carrega um projeto específico */
export function loadProject(id: string): ApostilaProject | null {
  const projects = loadAllProjects();
  return projects.find(p => p.id === id) || null;
}

/** Remove um projeto */
export function deleteProject(id: string): void {
  const projects = loadAllProjects().filter(p => p.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}
