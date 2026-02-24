import { AuthenticateWithRedirectCallback } from "@clerk/react-router";

const SSOCallback = () => {
  return (
    <AuthenticateWithRedirectCallback
      signInFallbackRedirectUrl="/"
      signUpFallbackRedirectUrl="/"
      signInForceRedirectUrl="/"
      signUpForceRedirectUrl="/"
    />
  );
};

export default SSOCallback;
