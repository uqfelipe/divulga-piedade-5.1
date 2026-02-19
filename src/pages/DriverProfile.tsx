
import React from 'react';
import { useParams } from 'react-router-dom';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import DriverProfileSkeleton from '@/components/drivers/profile/DriverProfileSkeleton';
import DriverProfileError from '@/components/drivers/profile/DriverProfileError';
import DriverProfileHeader from '@/components/drivers/profile/DriverProfileHeader';
import DriverVehicleInfo from '@/components/drivers/profile/DriverVehicleInfo';
import DriverWorkingHours from '@/components/drivers/profile/DriverWorkingHours';
import { useDriverData } from '@/hooks/useDriverData';

const DriverProfile: React.FC = () => {
  const { driverId } = useParams<{ driverId: string }>();
  const { driver, loading, error, refresh } = useDriverData(driverId);
  
  if (loading) {
    return <DriverProfileSkeleton />;
  }
  
  if (error || !driver) {
    return <DriverProfileError error={error} />;
  }
  
  return (
    <div className="min-h-screen pb-20 bg-background">
      <Header showBackButton title={driver.name} centerTitle />
      
      <div className="relative max-w-lg mx-auto">
        <DriverProfileHeader driver={driver} onRefresh={refresh} />
        <div className="px-4">
          <DriverVehicleInfo driver={driver} onRefresh={refresh} />
          <DriverWorkingHours workingHours={driver.working_hours} />
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
};

export default DriverProfile;
