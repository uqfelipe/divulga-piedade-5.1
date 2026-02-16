import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const BusinessRedirect = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      navigate(`/c/${id}`, { replace: true });
    }
  }, [id, navigate]);

  return null;
};

export default BusinessRedirect;
