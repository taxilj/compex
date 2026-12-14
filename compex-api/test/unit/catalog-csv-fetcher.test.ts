import { describe, expect, it } from "vitest";
import { createCsvFetcher } from "../../src/modules/catalog-import/fetchers/csv-fetcher.js";

describe("catalog CSV DigiKey RF export mapping", () => {
  it("maps manufacturer part numbers, media, specifications and private offers", async () => {
    const csv = Buffer.from([
      "Datasheet,Image,DK Part #,Mfr Part #,Mfr,Supplier,Description,Stock,Price,@ qty,Min Qty,Package,Series,Product Status,DigiKey Programmable,RF Family/Standard,Protocol,Modulation,Frequency,Data Rate,Power - Output,Sensitivity,Serial Interfaces,Antenna Type,Utilized IC / Part,Memory Size,Voltage - Supply,Current - Receiving,Current - Transmitting,Mounting Type,Operating Temperature,Package / Case,URL",
      'https://example.com/datasheet.pdf,//example.com/image.jpg,123-ABC,ESP32-TEST,Espressif Systems,DigiKey,"RF TXRX MODULE WIFI",1,2.5,1,1,"Tape & Reel",ESP32,Active,Verified,WiFi,"802.11b/g/n",-,2.4GHz,150Mbps,20dBm,-100dBm,UART,PCB Trace,ESP32-C3,"4MB Flash",3V ~ 3.6V,80mA,300mA,Surface Mount,-40°C ~ 85°C,32-VFQFN,https://www.digikey.com/example',
    ].join("\n"));

    const page = await createCsvFetcher(csv, ".csv").fetch();
    const item = page.items[0];

    expect(item).toMatchObject({
      mpn: "ESP32-TEST",
      manufacturer: "Espressif Systems",
      category: "RF Transceiver Modules & Modems",
      datasheetUrl: "https://example.com/datasheet.pdf",
      sourceUrl: "https://www.digikey.com/example",
      images: ["https://example.com/image.jpg"],
    });
    expect(item.specifications).toMatchObject({
      "RF Family/Standard": "WiFi",
      Protocol: "802.11b/g/n",
      Frequency: "2.4GHz",
    });
    expect(item.internalOffers).toEqual([
      expect.objectContaining({ supplier: "DigiKey", price: 2.5, stock: 1, minimumOrderQuantity: 1 }),
    ]);
  });
});
