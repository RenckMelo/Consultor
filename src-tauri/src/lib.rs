#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_shell::init())
    .plugin(tauri_plugin_opener::init())
    .plugin(tauri_plugin_fs::init())
    .plugin(tauri_plugin_dialog::init())
    .plugin(tauri_plugin_clipboard_manager::init())
    .plugin(tauri_plugin_http::init())
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      
      // Launch the sidecar server on startup
      let handle = app.handle().clone();
      tauri::async_runtime::spawn(async move {
        // Wait a bit for the app to fully initialize
        tokio::time::sleep(tokio::time::Duration::from_millis(500)).await;
        
        // Determine which sidecar to launch based on platform
        let sidecar_name = if cfg!(target_os = "windows") {
          "server"
        } else if cfg!(target_os = "macos") {
          // Check if running on Apple Silicon
          if cfg!(target_arch = "aarch64") {
            "server-macos-arm64"
          } else {
            "server-macos"
          }
        } else {
          "server"
        };
        
        // Launch the sidecar server
        match handle.shell().sidecar(sidecar_name) {
          Ok(mut child) => {
            // Spawn the sidecar
            if let Err(e) = child.spawn() {
              eprintln!("Failed to spawn {} sidecar: {}", sidecar_name, e);
            } else {
              println!("Server sidecar ({}) started successfully", sidecar_name);
            }
          }
          Err(e) => {
            eprintln!("Failed to create {} sidecar command: {}", sidecar_name, e);
          }
        }
      });
      
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
