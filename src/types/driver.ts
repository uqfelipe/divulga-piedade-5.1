export interface Driver {
  id: number;
  name: string;
  car: string;
  licensePlate: string;
  rating: number;
  avatar: string;
  vehicleType: 'car' | 'motorcycle';
}
