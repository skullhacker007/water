import React from 'react';
import { EmptyState, Header, ScreenContainer } from '@components';

export interface NotFoundScreenProps {
  onGoHome?: () => void;
}

export const NotFoundScreen: React.FC<NotFoundScreenProps> = ({
  onGoHome,
}) => (
  <ScreenContainer>
    <Header title="Not Found" />
    <EmptyState
      title="Screen not found"
      description="The requested route does not exist."
      actionLabel={onGoHome ? 'Go to Dashboard' : undefined}
      onAction={onGoHome}
    />
  </ScreenContainer>
);
