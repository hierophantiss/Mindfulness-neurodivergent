import React from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { BREATH_PATTERNS } from '../data/breathPatterns';
import { doseOfOldPage, shortBreathPath } from '../data/shortBreath';
import PracticeBreath from './PracticeBreath';
import GenericExercise from './GenericExercise';

// /practice/breath/:id is a breathing pattern when the id is one; otherwise
// it is a breath microdose or guided exercise (e.g. nostril-focus).
export default function BreathRoute() {
  const { id } = useParams();
  const location = useLocation();
  // "Delta" was removed: its sound lives on as "Sleep" in the Sanctuary.
  if (id === 'delta') return <Navigate to="/sanctuary?track=sleep-delta" replace />;
  // "Om Throat Resonance" was folded into A-U-M.
  if (id === 'om-resonance-throat') return <Navigate to="/practice/breath/aum-resonance" replace />;
  // "throat-chakra-humming" is now "throat-resonance" (a plainer address).
  if (id === 'throat-chakra-humming') return <Navigate to="/practice/breath/throat-resonance" replace state={location.state} />;
  // Cloud Hands was removed: its links open the other gentle flow, Greeting the Infinite.
  if (id === 'tai-chi-cloud-hands') return <Navigate to="/practice/breath/be-like-a-flower-5-5" replace state={location.state} />;
  // The rhythmic small doses' old pages (e.g. rhythm-5-5) open their breathing guide, short;
  // the check-in's answer travels on with it (the after-practice question reads it).
  const dose = doseOfOldPage(id);
  if (dose) return <Navigate to={shortBreathPath(dose)} replace state={location.state} />;
  const isPattern = !id || BREATH_PATTERNS.some(p => p.id === id);
  return isPattern ? <PracticeBreath /> : <GenericExercise />;
}
