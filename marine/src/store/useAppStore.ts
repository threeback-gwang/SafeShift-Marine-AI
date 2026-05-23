import { create } from 'zustand';

export type TaskStatus = 'SCHEDULED' | 'ASSIGNED' | 'SAFETY_CONFIRMED' | 'ZONE_CHECKED_IN' | 'POST_TASK_CHECK' | 'COMPLETED';

export interface Task {
  id: string;
  title: string;
  description: string;
  zone: string;
  assigneeId: string | null;
  status: TaskStatus;
  issueType: 'NONE' | 'DELAYED' | 'RISK';
  issueMemo: string | null;
}

export interface CrewMember {
  id: string;
  name: string;
  role: string;
  avatarUrl?: string;
}

export interface Alert {
  id: string;
  taskId: string;
  crewName: string;
  type: 'DELAYED' | 'RISK';
  message: string;
  timestamp: string;
}

export type PresetType = 'default' | 'heavy_weather' | 'port_arrival';

interface AppState {
  tasks: Task[];
  crew: CrewMember[];
  alerts: Alert[];
  currentUser: CrewMember | null;
  isCaptain: boolean;
  currentPreset: PresetType;
  
  // Actions
  loginAsCaptain: () => void;
  loginAsCrew: (crewId: string) => void;
  logout: () => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  reportTaskIssue: (taskId: string, type: 'DELAYED' | 'RISK', memo?: string) => void;
  clearAlert: (alertId: string) => void;
  generateReports: () => void; // Mock action
  setPreset: (preset: PresetType) => void;
}

const mockCrew: CrewMember[] = [
  { id: 'c1', name: '김갑판', role: '갑판원' },
  { id: 'c2', name: '이기관', role: '기관사' },
  { id: 'c3', name: '박조기', role: '조기장' },
  { id: 'c4', name: '최갑판장', role: '갑판장' },
];

const mockTasks: Task[] = [
  { id: 't1', title: '기관실 정기 점검', description: '좌현 엔진 파라미터 및 냉각 시스템 점검.', zone: '기관실(Engine Room)', assigneeId: 'c2', status: 'ASSIGNED', issueType: 'NONE', issueMemo: null },
  { id: 't2', title: '계류용 로프 점검', description: '선수 계류 라인의 마모 상태 점검.', zone: '선수 갑판(Forward Deck)', assigneeId: 'c1', status: 'SCHEDULED', issueType: 'NONE', issueMemo: null },
  { id: 't3', title: '구명정 대빗 윤활', description: '우현 구명정 대빗의 구동부 윤활 작업.', zone: '보트 갑판(Boat Deck)', assigneeId: 'c4', status: 'SAFETY_CONFIRMED', issueType: 'NONE', issueMemo: null },
  { id: 't4', title: '연료 펌프 유지보수', description: '메인 연료 펌프 필터 청소 및 누유 확인.', zone: '기관실(Engine Room)', assigneeId: 'c3', status: 'ZONE_CHECKED_IN', issueType: 'NONE', issueMemo: null },
];

export const useAppStore = create<AppState>((set) => ({
  tasks: mockTasks,
  crew: mockCrew,
  alerts: [
    { id: 'a1', taskId: 't4', crewName: '박조기', type: 'DELAYED', message: '창고에서 교체용 필터 수령 대기 중.', timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString() }
  ],
  currentUser: null,
  isCaptain: false,
  currentPreset: 'default',

  loginAsCaptain: () => set({ isCaptain: true, currentUser: null }),
  loginAsCrew: (crewId) => set((state) => ({ 
    isCaptain: false, 
    currentUser: state.crew.find(c => c.id === crewId) || null 
  })),
  logout: () => set({ isCaptain: false, currentUser: null }),
  
  updateTaskStatus: (taskId, status) => set((state) => ({
    tasks: state.tasks.map(t => t.id === taskId ? { ...t, status } : t)
  })),

  reportTaskIssue: (taskId, type, memo) => set((state) => {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return state;

    const crewMember = state.crew.find(c => c.id === task.assigneeId);
    const crewName = crewMember ? crewMember.name : 'Unknown';

    const newAlert: Alert = {
      id: Math.random().toString(36).substr(2, 9),
      taskId,
      crewName,
      type,
      message: memo || `작업 ${type === 'DELAYED' ? '지연이' : '위험이'} 보고되었습니다.`,
      timestamp: new Date().toISOString()
    };

    return {
      tasks: state.tasks.map(t => t.id === taskId ? { ...t, issueType: type, issueMemo: memo || null } : t),
      alerts: [newAlert, ...state.alerts]
    };
  }),

  clearAlert: (alertId) => set((state) => ({
    alerts: state.alerts.filter(a => a.id !== alertId)
  })),

  generateReports: () => {
    // Mock report generation
    console.log("Reports generated successfully.");
  },

  setPreset: (preset) => set({ currentPreset: preset })
}));
