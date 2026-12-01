import { router, useLocalSearchParams } from 'expo-router';
import { KeyRound } from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useFeedback } from '../components/feedback';
import { SheetScreen } from '../components/layout';
import { PinPad } from '../components/PinPad';
import { Button, IconBadge, T } from '../components/ui';
import { useI18n } from '../i18n';
import { haptic } from '../lib/native';
import { useLock } from '../security/LockProvider';
import { isObviousPin } from '../security/policy';
import { fonts, spacing } from '../theme';
import { useTheme } from '../theme/ThemeProvider';

type Mode = 'create' | 'change' | 'remove';
type Step = 'current' | 'new' | 'confirm';

/** Create, change or remove the PIN. Changing or removing always asks for the current PIN first. */
export default function SecurityPin() {
  const params = useLocalSearchParams<{ mode?: Mode }>();
  const mode: Mode = params.mode === 'change' || params.mode === 'remove' ? params.mode : 'create';
  const { t } = useI18n();
  const { colors } = useTheme();
  const { toast } = useFeedback();
  const lock = useLock();
  const [step, setStep] = useState<Step>(mode === 'create' ? 'new' : 'current');
  const [value, setValue] = useState('');
  const [first, setFirst] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);

  const fail = (msg: string) => {
    setError(msg);
    setValue('');
    setShake((n) => n + 1);
  };

  const finish = (msg: string) => {
    haptic.success();
    toast(msg);
    router.back();
  };

  const submit = async (pin: string) => {
    setError(null);
    if (busy) return;
    if (step === 'current') {
      setBusy(true);
      const res = await lock.checkPin(pin);
      setBusy(false);
      if (res === 'wait') return fail(t('lock.wait', { time: '…' }));
      if (res === 'wrong') return fail(t('lock.wrong'));
      if (mode === 'remove') {
        await lock.removePin();
        return finish(t('pin.removed'));
      }
      setValue('');
      setStep('new');
      return;
    }
    if (step === 'new') {
      if (isObviousPin(pin)) return fail(t('pin.obvious'));
      setFirst(pin);
      setValue('');
      setStep('confirm');
      return;
    }
    if (pin !== first) {
      setFirst('');
      setStep('new');
      return fail(t('pin.mismatch'));
    }
    setBusy(true);
    await lock.setPin(pin);
    setBusy(false);
    finish(mode === 'create' ? t('pin.created') : t('pin.changed'));
  };

  // Existing PIN: fixed length, submits automatically. New PIN: 4–6 digits, then "Continue".
  const fixedLength = step === 'current' ? lock.config.pin?.length : step === 'confirm' ? first.length : undefined;
  const onChange = (v: string) => {
    setError(null);
    setValue(v);
    if (fixedLength && v.length === fixedLength) submit(v);
  };

  const title = step === 'current' ? t('pin.currentTitle') : step === 'confirm' ? t('pin.confirmTitle') : mode === 'create' ? t('pin.createTitle') : t('pin.newTitle');

  return (
    <SheetScreen>
      <Animated.View key={step} entering={FadeIn.duration(250)} style={{ alignItems: 'center', paddingTop: spacing.lg }}>
        <IconBadge icon={KeyRound} size={56} />
        <T v="title" style={{ marginTop: spacing.md, textAlign: 'center' }}>{title}</T>
        {step === 'new' ? <T style={{ textAlign: 'center', marginTop: 6 }}>{t('pin.createBody')}</T> : null}
        <Text style={{ fontFamily: fonts.bodySemi, fontSize: 14, color: colors.dawnDeep, minHeight: 40, marginTop: 10, textAlign: 'center' }} accessibilityLiveRegion="polite">
          {error ?? ' '}
        </Text>
        <PinPad value={value} onChange={onChange} length={fixedLength} disabled={busy} shakeKey={shake} />
        {step === 'new' ? (
          <View style={{ alignSelf: 'stretch', marginTop: spacing.xl }}>
            <Button label={t('pin.continue')} disabled={value.length < 4} onPress={() => submit(value)} />
          </View>
        ) : null}
      </Animated.View>
    </SheetScreen>
  );
}
