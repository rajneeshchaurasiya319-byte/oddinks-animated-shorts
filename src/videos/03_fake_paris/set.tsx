import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {ParisWorld} from './parisSet';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: '03_fake_paris/voice.wav',
  bed: '03_fake_paris/bed.wav',
};

export const useSetData = () => null as any;

type P = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({st}) => <ParisWorld p={st.paris} />;

export const SetAfter: React.FC<P> = () => null;
