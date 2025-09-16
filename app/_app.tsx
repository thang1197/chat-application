import { AppProps } from 'next/app';

function App({ Component, pageProps }: AppProps) {
  return (
    // Wrap your app with the Redux Provider
    // <Provider store={store}>
      <Component {...pageProps} />
    // </Provider>
  );
}

export default App;