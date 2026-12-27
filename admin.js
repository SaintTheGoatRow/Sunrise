(() => {
  const CATEGORY_LABELS = {
    mains: 'Mains & Grills',
    traditional: 'Traditional',
    snacks: 'Poolside & Snacks',
    drinks: 'Drinks & Bar',
  };

  const BUCKET = 'menu-images';
  const db = window.db;

  const configWarning = document.getElementById('configWarning');
  const loginView = document.getElementById('loginView');
  const unauthView = document.getElementById('unauthView');
  const adminView = document.getElementById('adminView');
  const signOutBtn = document.getElementById('signOutBtn');

  const loginForm = document.getElementById('loginForm');
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  const loginBtn = document.getElementById('loginBtn');
  const loginError = document.getElementById('loginError');

  const unauthEmail = document.getElementById('unauthEmail');
  const unauthSignOut = document.getElementById('unauthSignOut');
  const adminEmail = document.getElementById('adminEmail');
  const dishCountLabel = document.getElementById('dishCountLabel');
  const adminNotice = document.getElementById('adminNotice');

  const dishForm = document.getElementById('dishForm');
  const formHeading = document.getElementById('formHeading');
  const editingIdInput = document.getElementById('editingId');
  const dishTitle = document.getElementById('dishTitle');
  const dishCategory = document.getElementById('dishCategory');
  const dishPrice = document.getElementById('dishPrice');
  const dishDesc = document.getElementById('dishDesc');
  const dishAvailable = document.getElementById('dishAvailable');
  const dishImageInput = document.getElementById('dishImageInput');
  const imagePreview = document.getElementById('imagePreview');
  const imagePreviewEmpty = document.getElementById('imagePreviewEmpty');
  const clearImageBtn = document.getElementById('clearImageBtn');
  const saveDishBtn = document.getElementById('saveDishBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');

  const adminEmptyState = document.getElementById('adminEmptyState');
  const adminDishList = document.getElementById('adminDishList');

  if (!db) {
    configWarning.hidden = false;
    return;
  }

  let dishes = [];
  let previewObjectUrl = null;
  let editingExistingImageUrl = null;
  let editingExistingImagePath = null;
  let removeExistingImage = false;

  const isSafeUrl = (url) =>
    typeof url === 'string' && /^(https?:\/\/|images\/|blob:)/i.test(url.trim());

  const formatZMW = (amount) => {
    const num = Number(amount) || 0;
    return `ZMW ${
      Number.isInteger(num)
        ? num.toLocaleString('en-US')
        : num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    }`;
  };

  const showView = (view) => {
    loginView.hidden = view !== 'login';
    unauthView.hidden = view !== 'unauth';
    adminView.hidden = view !== 'admin';
    signOutBtn.hidden = view !== 'admin';
  };

  const showNotice = (message, isError = false) => {
    adminNotice.textContent = message;
    adminNotice.classList.toggle('admin-status-error', isError);
    adminNotice.hidden = false;
    if (!isError) {
      window.setTimeout(() => {
        if (adminNotice.textContent === message) {
          adminNotice.hidden = true;
        }
      }, 3500);
    }
  };

  const revokePreviewUrl = () => {
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
  };

  const setPreview = (src) => {
    if (src && isSafeUrl(src)) {
      imagePreview.src = src;
      imagePreview.hidden = false;
      imagePreviewEmpty.hidden = true;
      clearImageBtn.hidden = false;
    } else {
      imagePreview.removeAttribute('src');
      imagePreview.hidden = true;
      imagePreviewEmpty.hidden = false;
      clearImageBtn.hidden = true;
    }
  };

  const resetForm = () => {
    dishForm.reset();
    editingIdInput.value = '';
    dishAvailable.checked = true;
    editingExistingImageUrl = null;
    editingExistingImagePath = null;
    removeExistingImage = false;
    revokePreviewUrl();
    setPreview(null);
    formHeading.textContent = 'Add New Dish';
    saveDishBtn.textContent = 'Add Dish';
    cancelEditBtn.hidden = true;
  };

  // Compress large phone photos client-side so dining.html stays fast on mobile data
  const compressImage = (file) =>
    new Promise((resolve) => {
      if (!file.type.startsWith('image/') || file.type === 'image/gif') {
        resolve({ blob: file, ext: (file.name.split('.').pop() || 'jpg').toLowerCase(), contentType: file.type });
        return;
      }

      const img = new Image();
      const objUrl = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        const maxWidth = 1200;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve({ blob: file, ext: 'jpg', contentType: file.type || 'image/jpeg' });
              return;
            }
            resolve({ blob, ext: 'jpg', contentType: 'image/jpeg' });
          },
          'image/jpeg',
          0.82
        );
      };

      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve({ blob: file, ext: 'jpg', contentType: file.type || 'image/jpeg' });
      };

      img.src = objUrl;
    });

  const uploadDishPhoto = async (file, titleText) => {
    const { blob, ext, contentType } = await compressImage(file);
    const slug = (titleText || 'dish')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'dish';
    const path = `${Date.now()}-${slug}.${ext}`;

    const { error } = await db.storage.from(BUCKET).upload(path, blob, {
      contentType,
      upsert: false,
    });
    if (error) throw error;

    const { data } = db.storage.from(BUCKET).getPublicUrl(path);
    return { path, url: data.publicUrl };
  };

  const renderDishes = () => {
    const count = dishes.length;
    dishCountLabel.textContent = `${count} ${count === 1 ? 'dish' : 'dishes'}`;
    adminEmptyState.hidden = count > 0;
    adminDishList.innerHTML = '';

    dishes.forEach((dish) => {
      const li = document.createElement('li');
      li.className = 'admin-dish-item';

      const thumb = document.createElement('div');
      thumb.className = 'admin-dish-thumb';
      if (dish.image_url && isSafeUrl(dish.image_url)) {
        const img = document.createElement('img');
        img.src = dish.image_url;
        img.alt = dish.title;
        img.loading = 'lazy';
        thumb.appendChild(img);
      } else {
        thumb.textContent = 'No photo';
      }

      const body = document.createElement('div');
      body.className = 'admin-dish-body';

      const top = document.createElement('div');
      top.className = 'admin-dish-top';

      const titleWrap = document.createElement('div');
      const h3 = document.createElement('h3');
      h3.textContent = dish.title;
      const meta = document.createElement('span');
      meta.className = 'admin-dish-meta';
      meta.textContent = `${CATEGORY_LABELS[dish.category] || dish.category} • ${formatZMW(dish.price)}`;
      titleWrap.append(h3, meta);

      const badge = document.createElement('span');
      badge.className = `admin-pill ${dish.available ? 'admin-pill-live' : 'admin-pill-off'}`;
      badge.textContent = dish.available ? 'Available' : 'Sold Out';

      top.append(titleWrap, badge);

      const desc = document.createElement('p');
      desc.className = 'admin-dish-desc';
      desc.textContent = dish.description;

      const actions = document.createElement('div');
      actions.className = 'admin-dish-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-outline btn-sm';
      editBtn.dataset.action = 'edit';
      editBtn.dataset.id = dish.id;
      editBtn.textContent = 'Edit';

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'btn btn-outline btn-sm';
      toggleBtn.dataset.action = 'toggle';
      toggleBtn.dataset.id = dish.id;
      toggleBtn.textContent = dish.available ? 'Mark Sold Out' : 'Mark Available';

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'cart-link-btn admin-delete-btn';
      delBtn.dataset.action = 'delete';
      delBtn.dataset.id = dish.id;
      delBtn.textContent = 'Delete';

      actions.append(editBtn, toggleBtn, delBtn);
      body.append(top, desc, actions);
      li.append(thumb, body);
      adminDishList.appendChild(li);
    });
  };

  const loadDishes = async () => {
    const { data, error } = await db
      .from('menu_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      showNotice(`Could not load menu items: ${error.message}`, true);
      return;
    }

    dishes = data || [];
    renderDishes();
  };

  const applySession = async (session) => {
    if (!session || !session.user) {
      showView('login');
      return;
    }

    const { data: adminRow, error } = await db
      .from('menu_admins')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (error || !adminRow) {
      unauthEmail.textContent = session.user.email || 'this user';
      showView('unauth');
      return;
    }

    adminEmail.textContent = session.user.email || 'Owner';
    showView('admin');
    await loadDishes();
  };

  const handleSignOut = async () => {
    await db.auth.signOut();
    dishes = [];
    resetForm();
    showView('login');
  };

  signOutBtn.addEventListener('click', handleSignOut);
  unauthSignOut.addEventListener('click', handleSignOut);

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    loginBtn.disabled = true;
    loginBtn.textContent = 'Signing in...';

    const { data, error } = await db.auth.signInWithPassword({
      email: loginEmail.value.trim(),
      password: loginPassword.value,
    });

    loginBtn.disabled = false;
    loginBtn.textContent = 'Sign In';

    if (error) {
      loginError.textContent = error.message;
      loginError.hidden = false;
      return;
    }

    loginPassword.value = '';
    await applySession(data.session);
  });

  dishImageInput.addEventListener('change', () => {
    const file = dishImageInput.files[0];
    revokePreviewUrl();
    if (!file) {
      setPreview(removeExistingImage ? null : editingExistingImageUrl);
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      showNotice('Image is too large. Please pick a photo under 15 MB.', true);
      dishImageInput.value = '';
      setPreview(removeExistingImage ? null : editingExistingImageUrl);
      return;
    }
    removeExistingImage = false;
    previewObjectUrl = URL.createObjectURL(file);
    setPreview(previewObjectUrl);
  });

  clearImageBtn.addEventListener('click', () => {
    dishImageInput.value = '';
    revokePreviewUrl();
    if (editingExistingImageUrl) {
      removeExistingImage = true;
    }
    setPreview(null);
  });

  cancelEditBtn.addEventListener('click', resetForm);

  dishForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = dishTitle.value.trim();
    const category = dishCategory.value;
    const price = Number(dishPrice.value);
    const description = dishDesc.value.trim();
    const available = dishAvailable.checked;
    const file = dishImageInput.files[0] || null;
    const editingId = editingIdInput.value;

    if (!title || !description || Number.isNaN(price) || price < 0) {
      showNotice('Please enter a valid title, description, and price.', true);
      return;
    }

    saveDishBtn.disabled = true;
    saveDishBtn.textContent = editingId ? 'Saving...' : 'Uploading...';

    let uploaded = null;
    try {
      let imageUrl = removeExistingImage ? null : editingExistingImageUrl;
      let imagePath = removeExistingImage ? null : editingExistingImagePath;

      if (file) {
        uploaded = await uploadDishPhoto(file, title);
        imageUrl = uploaded.url;
        imagePath = uploaded.path;
      }

      const payload = {
        title,
        category,
        price,
        description,
        available,
        image_url: imageUrl,
        image_path: imagePath,
      };

      const oldPathToRemove =
        editingId && editingExistingImagePath && (uploaded || removeExistingImage)
          ? editingExistingImagePath
          : null;

      if (editingId) {
        const { error } = await db.from('menu_items').update(payload).eq('id', editingId);
        if (error) throw error;
      } else {
        const { error } = await db.from('menu_items').insert([payload]);
        if (error) throw error;
      }

      if (oldPathToRemove) {
        await db.storage.from(BUCKET).remove([oldPathToRemove]);
      }

      resetForm();
      await loadDishes();
      showNotice(editingId ? `Updated "${title}".` : `Added "${title}" to the live menu.`);
    } catch (err) {
      if (uploaded) {
        await db.storage.from(BUCKET).remove([uploaded.path]);
      }
      showNotice(`Save failed: ${err.message}`, true);
    } finally {
      saveDishBtn.disabled = false;
      saveDishBtn.textContent = editingIdInput.value ? 'Save Changes' : 'Add Dish';
    }
  });

  adminDishList.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const id = btn.dataset.id;
    const dish = dishes.find((d) => d.id === id);
    if (!dish) return;

    if (btn.dataset.action === 'edit') {
      editingIdInput.value = dish.id;
      dishTitle.value = dish.title;
      dishCategory.value = dish.category;
      dishPrice.value = dish.price;
      dishDesc.value = dish.description;
      dishAvailable.checked = Boolean(dish.available);
      dishImageInput.value = '';
      revokePreviewUrl();
      editingExistingImageUrl = dish.image_url || null;
      editingExistingImagePath = dish.image_path || null;
      removeExistingImage = false;
      setPreview(editingExistingImageUrl);
      formHeading.textContent = 'Edit Dish';
      saveDishBtn.textContent = 'Save Changes';
      cancelEditBtn.hidden = false;
      dishForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (btn.dataset.action === 'toggle') {
      btn.disabled = true;
      const nextStatus = !dish.available;
      const { error } = await db
        .from('menu_items')
        .update({ available: nextStatus })
        .eq('id', dish.id);

      if (error) {
        showNotice(`Could not update status: ${error.message}`, true);
        btn.disabled = false;
        return;
      }

      await loadDishes();
      showNotice(`"${dish.title}" marked ${nextStatus ? 'Available' : 'Sold Out'}.`);
      return;
    }

    if (btn.dataset.action === 'delete') {
      if (!window.confirm(`Delete "${dish.title}" permanently from the menu?`)) return;
      btn.disabled = true;

      const { error } = await db.from('menu_items').delete().eq('id', dish.id);
      if (error) {
        showNotice(`Delete failed: ${error.message}`, true);
        btn.disabled = false;
        return;
      }

      if (dish.image_path) {
        await db.storage.from(BUCKET).remove([dish.image_path]);
      }

      if (editingIdInput.value === dish.id) {
        resetForm();
      }

      await loadDishes();
      showNotice(`Deleted "${dish.title}".`);
    }
  });

  // Initial check on page load
  (async () => {
    const { data } = await db.auth.getSession();
    await applySession(data.session);
  })();
})();
