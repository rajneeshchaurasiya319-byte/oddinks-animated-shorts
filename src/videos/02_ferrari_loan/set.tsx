import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car} from '../../engine/kits/downtown/street';
import {Ferrari, BankLobby, BankVault} from './bankSet';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: 'ferrari_loan/voice.wav',
  bed: 'ferrari_loan/bed.wav',
};

export const useSetData = () => null as any;

type P = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({st, tod}) => (
  <>
    <Town tod={tod} />
    <StreetClock hours={st.clock} />
    {st.cars.map((c, i) => <Car key={i} c={c} />)}
    {st.ferrari && (
      <Ferrari p={st.ferrari.p} ry={st.ferrari.ry} spin={st.ferrari.spin} driver={st.ferrari.driver} />
    )}
    {st.bank?.lobby && (
      <BankLobby keys={st.bank.keys} cash={st.bank.cash} interest={st.bank.interest} />
    )}
    {st.bank?.vault && (
      <BankVault doorShut={st.bank.doorShut} lockTurn={st.bank.lockTurn} />
    )}
  </>
);

export const SetAfter: React.FC<P> = () => null;
