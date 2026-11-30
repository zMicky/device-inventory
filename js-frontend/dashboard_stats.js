$(function() {
    let chartInstance = null;

    function animateNumber(element, target) {
        if (!element.length) return;
        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.text(target.toLocaleString());
                clearInterval(timer);
            } else {
                element.text(Math.floor(current).toLocaleString());
            }
        }, 16);
    }

    function renderLineChart(labels, data, year) {
        const ctx = document.getElementById('registrationChart').getContext('2d');
        if (chartInstance) chartInstance.destroy();

        // Create gradient fill
        const gradient = ctx.createLinearGradient(0, 0, 0, 280);
        gradient.addColorStop(0, 'rgba(0,48,135,0.3)');
        gradient.addColorStop(0.6, 'rgba(0,189,253,0.05)');
        gradient.addColorStop(1, 'rgba(0,189,253,0)');

        chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'New Farmers',
                    data: data,
                    borderColor: '#003087',
                    backgroundColor: gradient,
                    borderWidth: 3,
                    pointRadius: 5,
                    pointHoverRadius: 8,
                    pointBackgroundColor: '#00bdfd',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointShadowColor: 'rgba(0,48,135,0.3)',
                    pointShadowBlur: 6,
                    tension: 0.4,
                    fill: true,
                    segment: {
                        borderDash: (ctx) => ctx.p0.parsed.y === 0 && ctx.p1.parsed.y === 0 ? [5, 5] : undefined
                    }
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                plugins: {
                    tooltip: {
                        backgroundColor: '#001d59',
                        titleColor: '#fff',
                        titleFont: { family: 'Manrope', size: 12, weight: 'bold' },
                        bodyColor: '#c3e8ff',
                        bodyFont: { family: 'Inter', size: 11 },
                        borderColor: '#00bdfd',
                        borderWidth: 1,
                        padding: 8,
                        callbacks: {
                            label: function(context) {
                                let val = context.raw;
                                return `${val} farmer${val !== 1 ? 's' : ''}`;
                            }
                        }
                    },
                    legend: {
                        position: 'top',
                        align: 'end',
                        labels: {
                            boxWidth: 12,
                            boxHeight: 12,
                            font: { family: 'Manrope', size: 11, weight: 'bold' },
                            color: '#374151',
                            usePointStyle: true
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Number of farmers',
                            font: { family: 'Manrope', size: 10, weight: 'bold' },
                            color: '#9299b0'
                        },
                        ticks: {
                            stepSize: 1,
                            precision: 0,
                            font: { family: 'Inter', size: 11 },
                            color: '#6b7280'
                        },
                        grid: {
                            color: 'rgba(0,48,135,0.08)',
                            drawBorder: false,
                            lineWidth: 1
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Month',
                            font: { family: 'Manrope', size: 10, weight: 'bold' },
                            color: '#9299b0'
                        },
                        ticks: {
                            font: { family: 'Manrope', size: 11, weight: 'bold' },
                            color: '#4b5563'
                        },
                        grid: { display: false }
                    }
                },
                elements: {
                    line: {
                        borderJoin: 'round',
                        borderCap: 'round'
                    },
                    point: {
                        hoverBorderWidth: 3,
                        hoverBorderColor: '#fff'
                    }
                },
                layout: {
                    padding: {
                        top: 20,
                        bottom: 10,
                        left: 10,
                        right: 10
                    }
                }
            }
        });
    }

    $.ajax({
        url: 'backend/get_dashboard_stats.php',
        type: 'GET',
        dataType: 'json',
        success: function(res) {
            if (res.success) {
                const d = res.data;
                animateNumber($('#total-farmers'), d.total_farmers);
                animateNumber($('#active-farmers'), d.active_farmers);
                animateNumber($('#pending-approvals'), d.pending_approvals);
                animateNumber($('#total-farms'), d.total_farms);

                const pending = d.pending_approvals;
                const msg = pending === 1
                    ? 'The WonderPets system is running smoothly. You have <strong>1 pending registration</strong> requiring review today.'
                    : `The WonderPets system is running smoothly. You have <strong>${pending} pending registrations</strong> requiring review today.`;
                $('#welcome-message').html(msg);

                const months = d.monthly_trend.map(item => item.month);
                const counts = d.monthly_trend.map(item => item.count);
                $('#chart-subtitle').text(`Monthly new farmer sign-ups — ${d.current_year}`);
                renderLineChart(months, counts, d.current_year);
            } else {
                $('#welcome-message').text('Failed to load stats: ' + (res.message || 'Unknown error'));
            }
        },
        error: function() {
            $('#welcome-message').text('Network error while loading dashboard data.');
        }
    });
});