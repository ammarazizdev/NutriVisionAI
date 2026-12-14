import React from 'react';
import {EmptyState} from '../../components/ui/Misc';
import {Screen} from '../../components/ui/Screen';
import {Text} from '../../components/ui/Text';
import type {IconName} from '../../components/icons/Icon';
import {layout, spacing} from '../../theme';

/**
 * Temporary screen for tabs whose feature lands in a later phase.
 * Each instance is replaced by the real feature screen in its phase.
 */
export function makePhasePlaceholder(opts: {
  title: string;
  icon: IconName;
  phase: number;
  description: string;
}) {
  return function PhasePlaceholder() {
    return (
      <Screen bottomInset={layout.tabBarHeight}>
        <Text variant="h1" style={{marginTop: spacing.lg}}>
          {opts.title}
        </Text>
        <EmptyState
          icon={opts.icon}
          title={`Coming in Phase ${opts.phase}`}
          message={opts.description}
        />
      </Screen>
    );
  };
}
