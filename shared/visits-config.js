/* Internal visit counter — configuration.
   Fill key with the project's anon (public) key and set enabled:true once the
   visits table and the visit_stats function exist in Supabase.
   Until then nothing is sent and the pages behave exactly as before. */
window.MX_VISITS = {
  url: 'https://xboracsbzikojobumcke.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhib3JhY3Niemlrb2pvYnVtY2tlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM5NDA3MjAsImV4cCI6MjEwOTUxNjcyMH0.75KssvQblAX-1eOjmlSjkRM42Gn7oysGccLfUp8-qik',
  enabled: true,
  table: 'visits'
};
