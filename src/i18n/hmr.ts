
export default function createHmrUpdateLang(setLang: (data: Record<string, string>) => void) {
  // #ifdef H5
  if (import.meta.hot) {
    import.meta.hot.on('lang-update', (data) => {
      if (typeof data == 'object') {
        setLang(data);
      } else {
        try {
          const json = JSON.parse(data);
          setLang(json);
        } catch (error) {}
      }
    });
  }
  //#endif
}
