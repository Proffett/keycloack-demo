import {
  Card,
  CardTitle,
  CardBody,
  DescriptionList,
  DescriptionListGroup,
  DescriptionListTerm,
  DescriptionListDescription,
  Label,
  LabelGroup,
} from '@patternfly/react-core';
import type { UserProfile } from '../types';

export function Profile({ profile }: { profile: UserProfile }) {
  return (
    <Card>
      <CardTitle>Profile</CardTitle>
      <CardBody>
        <DescriptionList isHorizontal>
          <DescriptionListGroup>
            <DescriptionListTerm>Name</DescriptionListTerm>
            <DescriptionListDescription>{profile.name || '—'}</DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>Username</DescriptionListTerm>
            <DescriptionListDescription>{profile.username || '—'}</DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>Email</DescriptionListTerm>
            <DescriptionListDescription>{profile.email || '—'}</DescriptionListDescription>
          </DescriptionListGroup>
          <DescriptionListGroup>
            <DescriptionListTerm>Realm roles</DescriptionListTerm>
            <DescriptionListDescription>
              {profile.roles.length ? (
                <LabelGroup numLabels={20}>
                  {profile.roles.map((r) => (
                    <Label key={r} color="blue">
                      {r}
                    </Label>
                  ))}
                </LabelGroup>
              ) : (
                '—'
              )}
            </DescriptionListDescription>
          </DescriptionListGroup>
        </DescriptionList>
      </CardBody>
    </Card>
  );
}
