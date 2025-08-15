from sqlmodel import SQLModel, create_engine, Session
from sqlalchemy import text
from settings import DATABASE_URL

# Create database engine
engine = create_engine(DATABASE_URL, echo=False)

# Create all tables
def create_db_and_tables():
    SQLModel.metadata.create_all(engine)
    _migrate_schema()


def _migrate_schema():
    """Lightweight SQLite migrations for evolved models."""
    try:
        with engine.connect() as conn:
            # Ensure Background columns exist
            cols = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(Background)")}
            # Add new columns if missing
            if 'original_url' not in cols:
                conn.exec_driver_sql("ALTER TABLE Background ADD COLUMN original_url TEXT")
            if 'processed_url' not in cols:
                conn.exec_driver_sql("ALTER TABLE Background ADD COLUMN processed_url TEXT")
            if 'type' not in cols:
                conn.exec_driver_sql("ALTER TABLE Background ADD COLUMN type TEXT DEFAULT 'uploaded'")
            if 'tags' not in cols:
                conn.exec_driver_sql("ALTER TABLE Background ADD COLUMN tags TEXT DEFAULT ''")
            if 'created_at' not in cols:
                conn.exec_driver_sql("ALTER TABLE Background ADD COLUMN created_at TIMESTAMP")
            if 'cloudinary_public_id' not in cols:
                conn.exec_driver_sql("ALTER TABLE Background ADD COLUMN cloudinary_public_id TEXT")
            
            # Ensure Composition columns exist
            cols_c = {row[1] for row in conn.exec_driver_sql("PRAGMA table_info(Composition)")}
            if 'params_json' not in cols_c:
                conn.exec_driver_sql("ALTER TABLE Composition ADD COLUMN params_json JSON")
            if 'export_url' not in cols_c:
                conn.exec_driver_sql("ALTER TABLE Background ADD COLUMN export_url TEXT")
            if 'created_at' not in cols_c:
                conn.exec_driver_sql("ALTER TABLE Composition ADD COLUMN created_at TIMESTAMP")
            
            # Ensure ProductImage table exists (new table)
            try:
                conn.exec_driver_sql("""
                    CREATE TABLE IF NOT EXISTS ProductImage (
                        id INTEGER PRIMARY KEY,
                        name TEXT NOT NULL,
                        original_url TEXT NOT NULL,
                        removed_bg_url TEXT NOT NULL,
                        cloudinary_public_id_original TEXT,
                        cloudinary_public_id_removed TEXT,
                        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    )
                """)
            except Exception:
                pass  # Table might already exist
            
            # Migrate existing template data to placeholder URLs
            _migrate_template_urls(conn)
                
    except Exception as e:
        # Non-fatal: logging only
        print(f"Schema migration warning: {e}")

def _migrate_template_urls(conn):
    """Migrate existing template URLs from local paths to placeholder URLs"""
    try:
        # Get all template backgrounds
        result = conn.exec_driver_sql("SELECT id, name, original_url FROM Background WHERE type = 'template'")
        templates = result.fetchall()
        
        if templates:
            print(f"Migrating {len(templates)} existing templates to placeholder URLs...")
            
            # Define placeholder URL mapping
            placeholder_mapping = {
                "gradient-mint": "https://via.placeholder.com/1080x1080/98FB98/FFFFFF?text=Mint+Gradient",
                "gradient-peach": "https://via.placeholder.com/1080x1080/FFB6C1/FFFFFF?text=Peach+Gradient",
                "marble": "https://via.placeholder.com/1080x1080/F0F0F0/808080?text=Marble",
                "paper": "https://via.placeholder.com/1080x1080/F5F5DC/808080?text=Paper",
                "studio-gray": "https://via.placeholder.com/1080x1080/808080/FFFFFF?text=Studio+Gray",
                "wood": "https://via.placeholder.com/1080x1080/8B4513/FFFFFF?text=Wood"
            }
            
            for template_id, name, old_url in templates:
                # Check if this is a local file path that needs migration
                if old_url and (old_url.startswith('D:\\') or old_url.startswith('/') or 'static' in old_url):
                    # Generate a placeholder URL based on the name
                    placeholder_url = placeholder_mapping.get(name.lower(), 
                        f"https://via.placeholder.com/1080x1080/CCCCCC/FFFFFF?text={name.replace('-', '+')}")
                    
                    # Update the database
                    conn.exec_driver_sql(
                        "UPDATE Background SET original_url = ?, processed_url = ? WHERE id = ?",
                        (placeholder_url, placeholder_url, template_id)
                    )
                    print(f"  ✓ Migrated template '{name}' to placeholder URL")
            
            conn.commit()
            print("✓ Template migration completed successfully!")
            
    except Exception as e:
        print(f"Template migration failed: {e}")
        # Continue without failing the entire migration

# Get database session
def get_session():
    with Session(engine) as session:
        yield session
