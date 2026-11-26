import React from 'react';
import { Lab1_1, Lab1_2, Lab1_3, Lab1_4, Lab1_5 } from './Chapter1Labs';
import { Lab2_1, Lab2_2, Lab2_3, Lab2_4, Lab2_5 } from './Chapter2Labs';
import { Lab3_1, Lab3_2, Lab3_3, Lab3_4 } from './Chapter3Labs';
import { Lab4_1, Lab4_2, Lab4_3, Lab4_4 } from './Chapter4Labs';

export const labRegistry: Record<string, React.FC> = {
  '1-1': Lab1_1,
  '1-2': Lab1_2,
  '1-3': Lab1_3,
  '1-4': Lab1_4,
  '1-5': Lab1_5,
  '2-1': Lab2_1,
  '2-2': Lab2_2,
  '2-3': Lab2_3,
  '2-4': Lab2_4,
  '2-5': Lab2_5,
  '3-1': Lab3_1,
  '3-2': Lab3_2,
  '3-3': Lab3_3,
  '3-4': Lab3_4,
  '4-1': Lab4_1,
  '4-2': Lab4_2,
  '4-3': Lab4_3,
  '4-4': Lab4_4,
};

export const LabRouter: React.FC<{ subsectionId: string }> = ({ subsectionId }) => {
  const LabComponent = labRegistry[subsectionId];
  if (!LabComponent) return null;
  return <LabComponent key={subsectionId} />;
};
