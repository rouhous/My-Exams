/* Internal visit counter — configuration.
   Fill key with the project's anon (public) key and set enabled:true once the
   visits table and the visit_stats function exist in Supabase.
   Until then nothing is sent and the pages behave exactly as before. */
window.MX_VISITS = {
  url: 'https://xboracsbzikojobumcke.supabase.co',
  key: '',
  enabled: false,
  table: 'visits'
};
