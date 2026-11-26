import React from 'react';
import { Lab1_1, Lab1_2, Lab1_3 } from './Chapter1Labs';
import { Lab2_1, Lab2_2, Lab2_3 } from './Chapter2Labs';
import { Lab3_1, Lab3_2, Lab3_3 } from './Chapter3Labs';
import { Lab4_1, Lab4_2, Lab4_3 } from './Chapter4Labs';
import { Lab5_1, Lab5_2, Lab5_3 } from './Chapter5Labs';
import { Lab6_1, Lab6_2, Lab6_3 } from './Chapter6Labs';
import { Lab7_1, Lab7_2 } from './Chapter7Labs';

const labMap: Record<string, React.FC> = {
  '1-1': Lab1_1,
  '1-2': Lab1_2,
  '1-3': Lab1_3,
  '2-1': Lab2_1,
  '2-2': Lab2_2,
  '2-3': Lab2_3,
  '3-1': Lab3_1,
  '3-2': Lab3_2,
  '3-3': Lab3_3,
  '4-1': Lab4_1,
  '4-2': Lab4_2,
  '4-3': Lab4_3,
  '5-1': Lab5_1,
  '5-2': Lab5_2,
  '5-3': Lab5_3,
  '6-1': Lab6_1,
  '6-2': Lab6_2,
  '6-3': Lab6_3,
  '7-1': Lab7_1,
  '7-2': Lab7_2,
};

export const LabRouter: React.FC<{ subsectionId: string }> = ({ subsectionId }) => {
  const Component = labMap[subsectionId];
  if (!Component) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-slate-500">
        آزمایشگاه این درس در حال بارگذاری است...
      </div>
    );
  }
  return <Component />;
};
