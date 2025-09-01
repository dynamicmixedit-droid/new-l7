window.addEventListener('load', () => {

    // Use secure WebSocket if the page is served over HTTPS (Cloudflare)
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    let websocket = new WebSocket(protocol + '//' + document.domain + ':{port}');
    
    // Add WebSocket connection debugging
    websocket.onopen = function(event) {
        console.log('WebSocket connected successfully');
    };
    
    websocket.onerror = function(error) {
        console.error('WebSocket error:', error);
    };
    
    websocket.onclose = function(event) {
        console.log('WebSocket connection closed');
    };

    Highcharts.chart('graph', {
        chart: {
            type: 'spline',
            backgroundColor: 'rgba(0, 0, 0, 0)',
            animation: Highcharts.svg,
            marginRight: 10,
            events: {
                load: function () {
                    var series = this.series[0];
                    websocket.onmessage = function(message) {
                        console.log('WebSocket message received:', message.data);
                        var json = JSON.parse(message.data);
                        var date = new Date();
                        var x = date.getTime();
                        var y = json.requests;
                        console.log('Adding point to chart:', x, y);
                        series.addPoint([x, y], true, true);
                    }
                }
            }
        },

        time: {
            useUTC: false
        },
        title: {
            text: window.location.protocol + '//' + document.domain,
            style: {
                color: "#00FF00"
            }
        },
        xAxis: {
            type: 'datetime',
            tickPixelInterval: 150
        },
        yAxis: {
            title: {
                text: 'Requests'
            },
            plotLines: [{
                value: 0,
                width: 1,
                color: '#808080'
            }]
        },
        tooltip: {
            headerFormat: '<b>{series.name}</b><br/>',
            pointFormat: '{point.x:%Y-%m-%d %H:%M:%S}<br/>{point.y} r/s'
        },
        series: [{
            name: 'Requests per second',
            color: '#00FF00',
            data: function () {
                var data = [];
                var date = new Date();
                var time = date.getTime();

                for (var i = -19; i <= 0; i += 1) {
                    data.push({
                        x: time + i * 1000,
                        y: 0
                    });
                }
                return data;
            }()
        }]
    });

    document.querySelector('.highcharts-credits').remove();
});