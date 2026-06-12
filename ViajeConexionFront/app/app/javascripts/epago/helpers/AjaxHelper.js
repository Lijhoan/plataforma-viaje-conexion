export default class AjaxHelper{
    
    static request(config) {
		var xhr = new XMLHttpRequest();

		xhr.open(config.method, config.url);
		if(config.headers){
			for(var headerName in config.headers){
				var headerValue = config.headers[headerName];
				xhr.setRequestHeader(headerName, headerValue);
			}
		}
		xhr.setRequestHeader('Content-Type', config.contentType);
		xhr.onload = function() {
			if(config.callback){
				// var response=JSON.parse(xhr.responseText)
				var response = null;
				try {
					response=JSON.parse(xhr.responseText)
				}
				catch (error) {
					console.log(error);
				}
				const responseHeaders = xhr.getAllResponseHeaders().trim().split(/[\r\n]+/);
				let headers = {};
				responseHeaders.forEach(element => {
					const parts = element.split(': ');
					const header = parts.shift();
					const value = parts.join(': ');
					headers[header] = value;
				});
				config.callback(response, xhr.status, headers);
			}
			
		};
		xhr.send(config.body);
		xhr.onerror = function () {
			console.log('Ocurrió un error en la conexión');
			if(config.callback && typeof config.callback === 'function'){
				config.callback(null, -500);
			}
		};
	}
    
}