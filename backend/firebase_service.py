"""
Firebase Admin SDK service for backend authentication and Firestore operations
"""
import firebase_admin
from firebase_admin import credentials, auth, firestore
import os
from dotenv import load_dotenv

load_dotenv()

# Initialize Firebase Admin SDK
def initialize_firebase():
    """Initialize Firebase Admin SDK"""
    if not firebase_admin._apps:
        # Option 1: Use service account key file (recommended for production)
        service_account_path = os.getenv('FIREBASE_SERVICE_ACCOUNT_PATH')
        if service_account_path and os.path.exists(service_account_path):
            cred = credentials.Certificate(service_account_path)
            firebase_admin.initialize_app(cred)
        else:
            # Option 2: Use environment variables (for development)
            # You can also use Application Default Credentials if running on GCP
            try:
                # Try to initialize with default credentials
                firebase_admin.initialize_app()
            except Exception as e:
                print(f"Warning: Could not initialize Firebase Admin SDK: {e}")
                print("Please set FIREBASE_SERVICE_ACCOUNT_PATH or configure Application Default Credentials")
                return False
    return True

# Initialize on import
initialize_firebase()

def verify_firebase_token(token):
    """
    Verify Firebase ID token and return decoded token
    
    Args:
        token: Firebase ID token string
        
    Returns:
        Decoded token dict with user info, or None if invalid
    """
    try:
        decoded_token = auth.verify_id_token(token)
        return decoded_token
    except Exception as e:
        print(f"Token verification failed: {e}")
        return None

def get_user_from_token(token):
    """
    Get user info from Firebase token
    
    Args:
        token: Firebase ID token string
        
    Returns:
        dict with uid, email, and other user info, or None if invalid
    """
    decoded_token = verify_firebase_token(token)
    if decoded_token:
        return {
            'uid': decoded_token.get('uid'),
            'email': decoded_token.get('email'),
            'name': decoded_token.get('name'),
        }
    return None

def get_user_from_firestore(uid, role=None):
    """
    Get user data from Firestore
    
    Args:
        uid: User ID (Firebase UID)
        role: Optional role filter ('user' or 'doctor')
        
    Returns:
        User data dict or None if not found
    """
    try:
        db = firestore.client()
        
        # Try to get from specific collection first
        if role:
            collection_name = 'doctors' if role == 'doctor' else 'users'
            doc_ref = db.collection(collection_name).document(uid)
            doc = doc_ref.get()
            if doc.exists:
                return doc.to_dict()
        
        # Fallback to allUsers collection
        doc_ref = db.collection('allUsers').document(uid)
        doc = doc_ref.get()
        if doc.exists:
            return doc.to_dict()
        
        return None
    except Exception as e:
        print(f"Error getting user from Firestore: {e}")
        return None

def get_all_doctors():
    """
    Get all doctors from Firestore
    
    Returns:
        List of doctor documents
    """
    try:
        db = firestore.client()
        doctors_ref = db.collection('doctors')
        docs = doctors_ref.stream()
        
        doctors = []
        for doc in docs:
            doctor_data = doc.to_dict()
            doctor_data['id'] = doc.id
            doctors.append(doctor_data)
        
        return doctors
    except Exception as e:
        print(f"Error getting doctors from Firestore: {e}")
        return []

def create_user_record(uid, user_data):
    """
    Create user record in Firestore
    
    Args:
        uid: User ID (Firebase UID)
        user_data: Dict with user information (name, email, role, etc.)
        
    Returns:
        True if successful, False otherwise
    """
    try:
        db = firestore.client()
        
        # Add timestamp
        from datetime import datetime
        user_data['updatedAt'] = firestore.SERVER_TIMESTAMP
        
        # Create in specific collection
        collection_name = 'doctors' if user_data.get('role') == 'doctor' else 'users'
        db.collection(collection_name).document(uid).set(user_data)
        
        # Also create in allUsers collection
        db.collection('allUsers').document(uid).set(user_data)
        
        return True
    except Exception as e:
        print(f"Error creating user record: {e}")
        return False

# ==========================
# User Credentials Collection
# ==========================

def create_user_credentials(uid, email, name, additional_data=None):
    """
    Create user login credentials record in Firestore 'user_credentials' collection
    
    Args:
        uid: Firebase User ID
        email: User email address
        name: User full name
        additional_data: Optional dict with additional fields (phone, address, etc.)
        
    Returns:
        True if successful, False otherwise
    """
    try:
        db = firestore.client()
        from datetime import datetime
        
        credentials_data = {
            'uid': uid,
            'email': email.lower().strip(),
            'name': name,
            'role': 'user',
            'isActive': True,
            'createdAt': firestore.SERVER_TIMESTAMP,
            'updatedAt': firestore.SERVER_TIMESTAMP,
            'lastLogin': None
        }
        
        # Add any additional data
        if additional_data:
            credentials_data.update(additional_data)
        
        # Create document in user_credentials collection
        db.collection('user_credentials').document(uid).set(credentials_data)
        
        return True
    except Exception as e:
        print(f"Error creating user credentials: {e}")
        return False

def get_user_credentials(uid):
    """
    Get user credentials from Firestore 'user_credentials' collection
    
    Args:
        uid: Firebase User ID
        
    Returns:
        User credentials dict or None if not found
    """
    try:
        db = firestore.client()
        doc_ref = db.collection('user_credentials').document(uid)
        doc = doc_ref.get()
        
        if doc.exists:
            return doc.to_dict()
        return None
    except Exception as e:
        print(f"Error getting user credentials: {e}")
        return None

def update_user_credentials(uid, update_data):
    """
    Update user credentials in Firestore
    
    Args:
        uid: Firebase User ID
        update_data: Dict with fields to update
        
    Returns:
        True if successful, False otherwise
    """
    try:
        db = firestore.client()
        update_data['updatedAt'] = firestore.SERVER_TIMESTAMP
        
        db.collection('user_credentials').document(uid).update(update_data)
        return True
    except Exception as e:
        print(f"Error updating user credentials: {e}")
        return False

def record_user_login(uid):
    """
    Record user login timestamp
    
    Args:
        uid: Firebase User ID
        
    Returns:
        True if successful, False otherwise
    """
    return update_user_credentials(uid, {'lastLogin': firestore.SERVER_TIMESTAMP})

def get_all_user_credentials():
    """
    Get all user credentials from Firestore
    
    Returns:
        List of user credential documents
    """
    try:
        db = firestore.client()
        users_ref = db.collection('user_credentials')
        docs = users_ref.stream()
        
        users = []
        for doc in docs:
            user_data = doc.to_dict()
            user_data['id'] = doc.id
            users.append(user_data)
        
        return users
    except Exception as e:
        print(f"Error getting all user credentials: {e}")
        return []

# ==========================
# Doctor Credentials Collection
# ==========================

def create_doctor_credentials(uid, email, name, additional_data=None):
    """
    Create doctor login credentials record in Firestore 'doctor_credentials' collection
    
    Args:
        uid: Firebase User ID
        email: Doctor email address
        name: Doctor full name
        additional_data: Optional dict with additional fields (license, specialization, etc.)
        
    Returns:
        True if successful, False otherwise
    """
    try:
        db = firestore.client()
        from datetime import datetime
        
        credentials_data = {
            'uid': uid,
            'email': email.lower().strip(),
            'name': name,
            'role': 'doctor',
            'isActive': True,
            'createdAt': firestore.SERVER_TIMESTAMP,
            'updatedAt': firestore.SERVER_TIMESTAMP,
            'lastLogin': None
        }
        
        # Add any additional data
        if additional_data:
            credentials_data.update(additional_data)
        
        # Create document in doctor_credentials collection
        db.collection('doctor_credentials').document(uid).set(credentials_data)
        
        return True
    except Exception as e:
        print(f"Error creating doctor credentials: {e}")
        return False

def get_doctor_credentials(uid):
    """
    Get doctor credentials from Firestore 'doctor_credentials' collection
    
    Args:
        uid: Firebase User ID
        
    Returns:
        Doctor credentials dict or None if not found
    """
    try:
        db = firestore.client()
        doc_ref = db.collection('doctor_credentials').document(uid)
        doc = doc_ref.get()
        
        if doc.exists:
            return doc.to_dict()
        return None
    except Exception as e:
        print(f"Error getting doctor credentials: {e}")
        return None

def update_doctor_credentials(uid, update_data):
    """
    Update doctor credentials in Firestore
    
    Args:
        uid: Firebase User ID
        update_data: Dict with fields to update
        
    Returns:
        True if successful, False otherwise
    """
    try:
        db = firestore.client()
        update_data['updatedAt'] = firestore.SERVER_TIMESTAMP
        
        db.collection('doctor_credentials').document(uid).update(update_data)
        return True
    except Exception as e:
        print(f"Error updating doctor credentials: {e}")
        return False

def record_doctor_login(uid):
    """
    Record doctor login timestamp
    
    Args:
        uid: Firebase User ID
        
    Returns:
        True if successful, False otherwise
    """
    return update_doctor_credentials(uid, {'lastLogin': firestore.SERVER_TIMESTAMP})

def get_all_doctor_credentials():
    """
    Get all doctor credentials from Firestore
    
    Returns:
        List of doctor credential documents
    """
    try:
        db = firestore.client()
        doctors_ref = db.collection('doctor_credentials')
        docs = doctors_ref.stream()
        
        doctors = []
        for doc in docs:
            doctor_data = doc.to_dict()
            doctor_data['id'] = doc.id
            doctors.append(doctor_data)
        
        return doctors
    except Exception as e:
        print(f"Error getting all doctor credentials: {e}")
        return []
