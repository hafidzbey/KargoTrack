import type {
  AuthUser,
  CustomerItem,
  DriverStatItem,
  InboxMessageItem,
  ShipmentItem,
} from '../types';
import managerAvatar from '../assets/images/avatar_manager_1795325384322.jpg';
import driverAvatar from '../assets/images/avatar_driver_1795325383900.jpg';

// Frontend-only demo account. No token is issued; App renders labeled
// sample data when the API is unreachable or returns empty lists.
export const DEMO_EMAIL = 'demo@kargotrack.local';
export const DEMO_PASSWORD = 'demo1234';

export const DEMO_USER: AuthUser = {
  id: 0,
  name: 'Demo Operator (sample)',
  email: DEMO_EMAIL,
  role: 'demo',
  title: 'Demo Operator',
  organization: 'KargoTrack Demo',
  subscriptionPlan: 'demo',
  avatarUrl: managerAvatar,
  trialDaysLeft: 7,
};

export const isDemoUser = (u: AuthUser | null) => u?.email === DEMO_EMAIL;

const driver = (id: number, name: string, plate: string) => ({
  id,
  name,
  carrier: 'Sample Carrier',
  phone: '+62-800-0000-0000',
  avatarUrl: driverAvatar,
  vehiclePlate: plate,
});

export const DEMO_SHIPMENTS: ShipmentItem[] = [
  {
    id: 9001, orderCode: 'DEMO-001', trackingRef: 'SAMPLE-TRK-001', shipmentId: 'SHP-DEMO-1',
    status: 'IN TRANSIT', originCode: 'JKT', originCity: 'Jakarta (sample)', originTime: '08:00',
    originLat: -6.2, originLng: 106.816, destCode: 'SBY', destCity: 'Surabaya (sample)', destTime: '20:00',
    destLat: -7.257, destLng: 112.752, currentLat: -6.9, currentLng: 109.6, progressPct: 48,
    dropoffEta: 'Today 20:00 (sample)', dropoffLocation: 'Surabaya warehouse (sample)', dropoffTag: 'Sample',
    driverId: 1, customerId: 1, driver: driver(1, 'Sample Driver One', 'B 9001 DEMO'),
    events: [
      { id: 1, shipmentRecordId: 9001, dateLabel: 'Sample', statusTitle: 'Picked up (sample)', timeLabel: '08:00', isCompleted: true, isEstimated: false, sortOrder: 1 },
      { id: 2, shipmentRecordId: 9001, dateLabel: 'Sample', statusTitle: 'In transit (sample)', timeLabel: '12:00', isCompleted: true, isEstimated: false, sortOrder: 2 },
      { id: 3, shipmentRecordId: 9001, dateLabel: 'Sample', statusTitle: 'Delivery (sample)', timeLabel: '20:00', isCompleted: false, isEstimated: true, sortOrder: 3 },
    ],
  },
  {
    id: 9002, orderCode: 'DEMO-002', trackingRef: 'SAMPLE-TRK-002', shipmentId: 'SHP-DEMO-2',
    status: 'PENDING', originCode: 'BDG', originCity: 'Bandung (sample)', originTime: '09:30',
    originLat: -6.917, originLng: 107.619, destCode: 'JKT', destCity: 'Jakarta (sample)', destTime: '15:00',
    destLat: -6.2, destLng: 106.816, currentLat: -6.917, currentLng: 107.619, progressPct: 5,
    dropoffEta: 'Today 15:00 (sample)', dropoffLocation: 'Jakarta hub (sample)', dropoffTag: 'Sample',
    driverId: 2, customerId: 2, driver: driver(2, 'Sample Driver Two', 'D 9002 DEMO'),
    events: [
      { id: 4, shipmentRecordId: 9002, dateLabel: 'Sample', statusTitle: 'Awaiting pickup (sample)', timeLabel: '09:30', isCompleted: false, isEstimated: true, sortOrder: 1 },
    ],
  },
  {
    id: 9003, orderCode: 'DEMO-003', trackingRef: 'SAMPLE-TRK-003', shipmentId: 'SHP-DEMO-3',
    status: 'DELIVERED', originCode: 'SMG', originCity: 'Semarang (sample)', originTime: '06:00',
    originLat: -6.966, originLng: 110.416, destCode: 'YGY', destCity: 'Yogyakarta (sample)', destTime: '11:00',
    destLat: -7.795, destLng: 110.369, currentLat: -7.795, currentLng: 110.369, progressPct: 100,
    dropoffEta: 'Delivered (sample)', dropoffLocation: 'Yogyakarta (sample)', dropoffTag: 'Sample',
    driverId: 3, customerId: 3, driver: driver(3, 'Sample Driver Three', 'H 9003 DEMO'),
    events: [
      { id: 5, shipmentRecordId: 9003, dateLabel: 'Sample', statusTitle: 'Delivered (sample)', timeLabel: '11:00', isCompleted: true, isEstimated: false, sortOrder: 1 },
    ],
  },
  {
    id: 9004, orderCode: 'DEMO-004', trackingRef: 'SAMPLE-TRK-004', shipmentId: 'SHP-DEMO-4',
    status: 'IN TRANSIT', originCode: 'JKT', originCity: 'Jakarta (sample)', originTime: '07:15',
    originLat: -6.2, originLng: 106.816, destCode: 'BDG', destCity: 'Bandung (sample)', destTime: '13:00',
    destLat: -6.917, destLng: 107.619, currentLat: -6.6, currentLng: 107.2, progressPct: 62,
    dropoffEta: 'Today 13:00 (sample)', dropoffLocation: 'Bandung depot (sample)', dropoffTag: 'Sample',
    driverId: 4, customerId: 1, driver: driver(4, 'Sample Driver Four', 'B 9004 DEMO'),
    events: [
      { id: 6, shipmentRecordId: 9004, dateLabel: 'Sample', statusTitle: 'In transit (sample)', timeLabel: '10:00', isCompleted: true, isEstimated: false, sortOrder: 1 },
    ],
  },
];

export const DEMO_STATS: DriverStatItem[] = (
  [
    ['W', 62, 18, 20, '32h', '9h', '10h'],
    ['M', 58, 20, 22, '128h', '44h', '48h'],
    ['6M', 60, 19, 21, '760h', '240h', '266h'],
    ['Y', 61, 18, 21, '1520h', '448h', '522h'],
  ] as const
).map(([timeframe, onTheWayPct, unloadingPct, loadingPct, onTheWayDuration, unloadingDuration, loadingDuration], i) => ({
  id: 9000 + i, timeframe, onTheWayPct, unloadingPct, loadingPct,
  onTheWayDuration, unloadingDuration, loadingDuration,
}));

export const DEMO_CUSTOMERS: CustomerItem[] = [
  { id: 9001, name: 'Sample Customer One', company: 'Sample Logistics Co.', email: 'sample1@example.local', phone: '+62-800-0000-0001', city: 'Jakarta', totalShipments: 42, status: 'Active (sample)' },
  { id: 9002, name: 'Sample Customer Two', company: 'Demo Retail Group', email: 'sample2@example.local', phone: '+62-800-0000-0002', city: 'Bandung', totalShipments: 27, status: 'Active (sample)' },
  { id: 9003, name: 'Sample Customer Three', company: 'Example Manufacturing', email: 'sample3@example.local', phone: '+62-800-0000-0003', city: 'Surabaya', totalShipments: 18, status: 'Active (sample)' },
];

export const DEMO_INBOX: InboxMessageItem[] = [
  { id: 9001, senderName: 'Sample Dispatch', senderRole: 'Dispatcher (sample)', shipmentRef: 'DEMO-001', subject: 'Sample: shipment departed Jakarta', preview: 'Labeled sample message — demo data only.', timeLabel: 'Sample', unread: true },
  { id: 9002, senderName: 'Sample Driver One', senderRole: 'Driver (sample)', shipmentRef: 'DEMO-004', subject: 'Sample: ETA update for Bandung', preview: 'Labeled sample message — demo data only.', timeLabel: 'Sample', unread: true },
  { id: 9003, senderName: 'Sample Support', senderRole: 'Support (sample)', shipmentRef: 'DEMO-003', subject: 'Sample: delivery confirmed', preview: 'Labeled sample message — demo data only.', timeLabel: 'Sample', unread: false },
];
