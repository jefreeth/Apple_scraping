import os
import time
import pandas as pd
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

URL = "https://www.celudmovil.com.co/collections/coleccion-de-apple/apple"
ARCHIVO_SALIDA = "productos_apple.csv"

#configuracion del navegador
def crear_driver() -> webdriver.Chrome:
    options = webdriver.ChromeOptions()
    if os.getenv("HEADLESS") == "true": 
        options.add_argument("--headless")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
    else:
        options.add_argument("--starts-maximized")
    #iniciamos el driver de Chrome con las opciones
    return webdriver.Chrome(options=options)

def extraer_productos(driver: webdriver.Chrome) -> list[dict]:
    print("cargando pagina...")
    driver.get(URL)

    #configuramos un tiempo de espera para que cargue el navegador
    wait =  WebDriverWait(driver, 20)

    #esperamos que un elemento este en la pagina
    wait.until(
        EC.presence_of_all_elements_located((By.XPATH, "//div[@class='grid-product__meta']"))

    )

    #buscamos todos los contenedores principales de los productos
    productos = driver.find_elements(By.XPATH,".//div[@class= 'grid-product__content']" )
    todos_productos = []

    for producto in productos:
        try:
            #extraemos el titulo del texto dentro de la tarjerta
            titulos = producto.find_elements(By.XPATH, ".//div[@class='grid-product__title']")
            titulo = titulos[0].text.strip() if titulos else producto.text.strip()
            
            #bucle para buscar el enlace del producto
            link = "N/A"
            enlace = producto.find_elements(By.XPATH, ".//a[@href]")

            if enlace:
                link = enlace[0].get_attribute("href")

            #extraccion del precio
            precio = "N/A"
            precios = producto.find_elements(By.XPATH, ".//span[contains(@class, 'sale-price')]")

            if precios:
                precio = precios[0].text.strip()


            #guardamos toda la informacion en el diccionario vacio
            todos_productos.append({
                "titulo": titulo,
                "precio": precio,
                "link":link
            })

        except Exception as e:
            print("error procesando los productos", e)

    return todos_productos
def guardar_CSV(datos: list[dict], ruta: str) -> pd.DataFrame:
    if not datos:
        raise ValueError("no se encontraron productos")

    df = pd.DataFrame(datos)
    df.to_csv(ruta, index=False, encoding="utf-8-sig")
    return df

def main() -> None:
    #cerramos el navegador 
    driver= crear_driver()
    try:
        datos = extraer_productos(driver)
    finally:
        driver.quit()

    df_apple = guardar_CSV(datos, ARCHIVO_SALIDA)
    print(df_apple.head(10))

if __name__ == "__main__":
    main()
