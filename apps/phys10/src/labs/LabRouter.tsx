import React from 'react';
import { Lab1_1, Lab1_2, Lab1_3 } from './Chapter1LabsA';
import { Lab1_4, Lab1_5, Lab1_6 } from './Chapter1LabsB';
import { Lab2_1, Lab2_2, Lab2_3 } from './Chapter2LabsA';
import { Lab2_4, Lab2_5 } from './Chapter2LabsB';
import { Lab3_1, Lab3_2, Lab3_3, Lab3_4 } from './Chapter3LabsA';
import { Lab3_5, Lab3_6, Lab3_7 } from './Chapter3LabsB';
import { Lab4_1, Lab4_2, Lab4_3 } from './Chapter4LabsA';
import { Lab4_4, Lab4_5 } from './Chapter4LabsB';

const labRegistry: Record<string, React.FC> = {
  '1-1': Lab1_1,
  '1-2': Lab1_2,
  '1-3': Lab1_3,
  '1-4': Lab1_4,
  '1-5': Lab1_5,
  '1-6': Lab1_6,
  '2-1': Lab2_1,
  '2-2': Lab2_2,
  '2-3': Lab2_3,
  '2-4': Lab2_4,
  '2-5': Lab2_5,
  '3-1': Lab3_1,
  '3-2': Lab3_2,
  '3-3': Lab3_3,
  '3-4': Lab3_4,
  '3-5': Lab3_5,
  '3-6': Lab3_6,
  '3-7': Lab3_7,
  '4-1': Lab4_1,
  '4-2': Lab4_2,
  '4-3': Lab4_3,
  '4-4': Lab4_4,
  '4-5': Lab4_5,
};

export const LabRouter: React.FC<{ subsectionId: string }> = ({ subsectionId }) => {
  const LabComponent = labRegistry[subsectionId];
  if (!LabComponent) return null;
  return <LabComponent key={subsectionId} />;
};
