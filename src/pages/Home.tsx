import { Content, Card, CardBody, Button } from '@patternfly/react-core';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { Profile } from '../components/Profile';

const REQUIRED_ROLE = import.meta.env.VITE_REQUIRED_ROLE;

export function Home() {
  const { authenticated, profile, login } = useAuth();

  if (!authenticated || !profile) {
    return (
      <Card>
        <CardBody>
          <Content component="p">
            You are not signed in. Click <strong>Login</strong> to authenticate against
            Keycloak using Authorization Code Flow with PKCE.
          </Content>
          <br />
          <Button variant="primary" onClick={login}>
            Login
          </Button>
        </CardBody>
      </Card>
    );
  }

  return (
    <>
      <Profile profile={profile} />
      <br />
      <Card>
        <CardBody>
          <Content component="p">
            The protected page below requires the <strong>{REQUIRED_ROLE}</strong> realm role.
          </Content>
          <br />
          <Button component={(props) => <Link {...props} to="/secure" />} variant="secondary">
            Go to protected page
          </Button>
        </CardBody>
      </Card>
    </>
  );
}
