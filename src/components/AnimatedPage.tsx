import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useNavigation } from '../contexts/NavigationContext';
import { pageTransitionConfig } from '../config/animations';

interface AnimatedPageProps {
  children: ReactNode;
}

const AnimatedPage = ({ children }: AnimatedPageProps) => {
  const { direction } = useNavigation();

  const variants = {
    enterRight: {
      x: '100%',
      opacity: 0,
    },
    enterLeft: {
      x: '-100%',
      opacity: 0,
    },
    fadeIn: {
      x: 0,
      opacity: 0,
      scale: 0.98,
    },
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exitLeft: {
      x: '-100%',
      opacity: 0,
    },
    exitRight: {
      x: '100%',
      opacity: 0,
    },
  };

  // Determine initial and exit states based on direction
  const getInitialState = () => {
    if (direction === 'left') return 'enterRight';
    if (direction === 'right') return 'enterLeft';
    return 'fadeIn';
  };

  const getExitState = () => {
    if (direction === 'left') return 'exitLeft';
    if (direction === 'right') return 'exitRight';
    return 'center';
  };

  return (
    <motion.div
      initial={getInitialState()}
      animate="center"
      exit={getExitState()}
      variants={variants}
      transition={{
        type: 'spring',
        stiffness: pageTransitionConfig.stiffness,
        damping: pageTransitionConfig.damping,
        duration: pageTransitionConfig.duration,
      }}
      style={{
        width: '100%',
        height: '100%',
      }}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedPage;
