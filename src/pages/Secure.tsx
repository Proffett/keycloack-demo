import { Card, CardTitle, CardBody, Content } from '@patternfly/react-core';
import { useAuth } from '../auth/AuthProvider';
import { MockChart } from '../components/MockChart';

export function Secure() {
  const { profile } = useAuth();

  return (
    <Card>
      <CardTitle>Protected resource</CardTitle>
      <CardBody>
        <Content component="p">
          You can see this page because your account holds the required realm role.
        </Content>
        <Content component="p">
          Signed in as <strong>{profile?.name || profile?.username}</strong>.
        </Content>
        <Content component="h3" style={{ marginTop: 16 }}>
          Weekly activity (mock)
        </Content>
        <MockChart />
      </CardBody>
    </Card>
  );
}
