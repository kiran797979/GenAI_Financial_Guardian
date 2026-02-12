import React from 'react';
import Dashboard from '../components/Dashboard';

const Results = ({ data, healthScore, onBack }) => {
  return (
    <div className="min-h-screen animated-bg">
      <Dashboard data={data} healthScore={healthScore} onBack={onBack} />
    </div>
  );
};

export default Results;
