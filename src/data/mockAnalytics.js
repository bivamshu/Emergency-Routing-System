// src/data/mockAnalytics.js

// 1. Response Time Trend (Line Chart Data)
export const RESPONSE_TIME_TREND = [
    { time: '06:00', avgTime: 48, targetTime: 22 },
    { time: '08:00', avgTime: 40, targetTime: 18 },
    { time: '10:00', avgTime: 36, targetTime: 18 },
    { time: '12:00', avgTime: 34, targetTime: 20 },
    { time: '14:00', avgTime: 38, targetTime: 17 },
    { time: '16:00', avgTime: 52, targetTime: 22 },
    { time: '18:00', avgTime: 56, targetTime: 25 },
    { time: '20:00', avgTime: 45, targetTime: 20 },
  ];
  
  // 2. Emergency Types (Donut Chart Data)
  export const EMERGENCY_TYPES = [
    { name: 'Landslide', value: 34, color: '#f59e0b' },      // Amber/Yellow
    { name: 'Flood', value: 28, color: '#3b82f6' },          // Blue
    { name: 'Earthquake', value: 18, color: '#ef4444' },     // Red
    { name: 'Road Collapse', value: 12, color: '#8b5cf6' },  // Purple
    { name: 'Other', value: 8, color: '#64748b' },           // Slate/Gray
  ];
  
  // 3. Vehicle Utilization (Grouped Bar Chart Data)
  export const VEHICLE_UTILIZATION = [
    { type: 'AMB', Dispatched: 4, Available: 3, Maintenance: 1 },
    { type: 'HLC', Dispatched: 2, Available: 1, Maintenance: 0 },
    { type: 'MCY', Dispatched: 1, Available: 4, Maintenance: 0 },
    { type: 'RES', Dispatched: 2, Available: 2, Maintenance: 1 },
  ];
  
  // 4. Hospital Capacity (Bar Chart Data)
  export const HOSPITAL_CAPACITY = [
    { name: 'Bir', capacity: 76, fill: '#f59e0b' },
    { name: 'Bharatpur', capacity: 89, fill: '#ef4444' },
    { name: 'Dhaulagiri', capacity: 34, fill: '#10b981' },
    { name: 'Palpa', capacity: 51, fill: '#10b981' },
    { name: 'Pokhara', capacity: 93, fill: '#ef4444' },
    { name: 'Ramechhap', capacity: 22, fill: '#10b981' },
  ];