import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from '../lib/db';
import { db } from '../lib/db';
import { useAuth } from '../App';

export const PageTracker = () => {
  // Page tracking disabled to conserve Firebase free tier write quotas
  return null;
};
