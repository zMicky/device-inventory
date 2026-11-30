
const STATUS_UPDATE_URL = 'backend/update_farmer_status.php';

// Global variable to store the pending action
let pendingAction = null; // { farmer_id, action }

/**
 * Show a blue toast message
 * @param {string} message 
 * @param {string} type 
 */
function showToast(message, type = 'info') {
    // Remove existing toast if any
    const existingToast = document.querySelector('.fm-toast');
    if (existingToast) existingToast.remove();

    // Create toast element
    const toast = document.createElement('div');
    toast.className = 'fm-toast';
    toast.innerHTML = `
        <div class="fm-toast-icon">
            <span class="material-symbols-outlined">${type === 'success' ? 'check_circle' : (type === 'error' ? 'error' : 'info')}</span>
        </div>
        <div class="fm-toast-message">${message}</div>
        <button class="fm-toast-close">&times;</button>
    `;
    document.body.appendChild(toast);

    // Animate in
    setTimeout(() => toast.classList.add('show'), 10);

    // Close button
    toast.querySelector('.fm-toast-close').addEventListener('click', () => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    });

    // Auto remove after 4 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }
    }, 4000);
}

/**
 * Shows the reason modal for approve/reject
 * @param {number} farmerId 
 * @param {string} action 'approve' or 'reject'
 */
function showReasonModal(farmerId, action) {
    pendingAction = { farmer_id: farmerId, action: action };
    $('#modal-title').text(action === 'approve' ? 'Approve Farmer' : 'Reject Farmer');
    $('#reason-text').val('');
    $('#reasonModal').addClass('active');
}

/**
 * Sends the status update request to the server
 */
function submitStatusUpdate() {
    if (!pendingAction) return;

    const reason = $('#reason-text').val().trim();
    if (!reason) {
        showToast('Please provide a reason.', 'error');
        return;
    }

    // Disable confirm button during request
    const $confirmBtn = $('#modal-confirm');
    $confirmBtn.prop('disabled', true).text('Processing...');

    $.ajax({
        url: STATUS_UPDATE_URL,
        type: 'POST',
        data: {
            farmer_id: pendingAction.farmer_id,
            action: pendingAction.action,
            reason: reason
        },
        dataType: 'json',
        success: function(res) {
            if (res.success) {
                showToast(res.message, 'success');
                $('#reasonModal').removeClass('active');
                // Refresh the farmer list (function provided by fetch_farmers.js)
                if (typeof fetchFarmers === 'function') {
                    fetchFarmers();
                } else {
                    location.reload(); // fallback
                }
                // Close the drawer if it's open
                if (typeof closeDrawer === 'function') {
                    closeDrawer();
                }
            } else {
                showToast('Error: ' + (res.message || 'Unknown error'), 'error');
            }
        },
        error: function(xhr) {
            showToast('Network error: ' + xhr.statusText, 'error');
        },
        complete: function() {
            $confirmBtn.prop('disabled', false).text('Confirm');
            pendingAction = null;
        }
    });
}

// Initialize event handlers when the document is ready
$(function() {
    // Use event delegation for dynamic elements (buttons inside drawer)
    $(document).on('click', '.js-approve', function(e) {
        e.stopPropagation();
        const farmerId = $(this).data('id');
        if (farmerId) showReasonModal(farmerId, 'approve');
    });

    $(document).on('click', '.js-reject', function(e) {
        e.stopPropagation();
        const farmerId = $(this).data('id');
        if (farmerId) showReasonModal(farmerId, 'reject');
    });

    // Modal confirm button
    $('#modal-confirm').on('click', submitStatusUpdate);

    // Modal cancel / backdrop click to close
    $('#modal-cancel, #reasonModal').on('click', function(e) {
        if (e.target === this || e.target.id === 'modal-cancel') {
            $('#reasonModal').removeClass('active');
            pendingAction = null;
        }
    });
});