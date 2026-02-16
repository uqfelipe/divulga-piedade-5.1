import React from 'react';

interface BusinessCartWrapperProps {
  businessId?: number;
  children: React.ReactNode;
}

const BusinessCartWrapper: React.FC<BusinessCartWrapperProps> = ({ children }) => {
  return <>{children}</>;
};

export default BusinessCartWrapper;