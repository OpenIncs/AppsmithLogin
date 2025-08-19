export default {
  supabase: createClient(
    "https://iuloumxlntlyctvqxwss.supabase.co",
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml1bG91bXhsbnRseWN0dnF4d3NzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIxMDYxMTMsImV4cCI6MjA2NzY4MjExM30.9Y6zAStqXiIkpA6CrAjid727I6oVlH9LvsHD_fgBVo4"
  ),

  signin: async () => {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email: inp_email.text.trim(),
      password: inp_password.text
    });

    if (error) {
      showAlert("Login failed: " + error.message, "error");
    } else {
      showAlert("Welcome!", "success");
      navigateTo("HomePage");
    }
  }
};
